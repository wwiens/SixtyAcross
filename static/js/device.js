"use strict";
function clockTarget(input) {
  const match = /^(?:http:\/\/)?(\d{1,3}(?:\.\d{1,3}){3})\/?$/i.exec(input.trim());
  if (!match) return null;
  const octets = match[1].split(".").map(Number);
  const [a,b] = octets;
  if (octets.some(v=>v>255) || octets.join(".")!==match[1]) return null;
  if (a===10 || (a===192 && b===168) || (a===172 && b>=16 && b<=31)) return match[1];
  return null;
}
(()=>{
  const el=id=>document.getElementById(id);
  function status(text) {

    if(dialog.open) el("target-note").textContent=text;
  }
  const label=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  function button(text,action) {
    const b=label("button",text);
    b.type="button";
    b.onclick=action;
    return b;
  }
  const nameOf=raw=>raw.byteLength?new TextDecoder().decode(raw.slice(4,16)).trim():"Empty";
  let session=null,sequence=0;
  const dialog=el("transfer");
  let outgoing=null,selectedSlot=null;
  function manualLink() {
    const link=el("continue"),address=clockTarget(el("address").value);
    link.hidden=true;
    link.removeAttribute("href");
    if(!outgoing || session || !address || !el("manual-send").open) return;
    const data=new Uint8Array(outgoing);
    let encoded="";
    // Full chunks end on a three-byte boundary.
    for(let i=0;i<data.length;i+=24576)
      encoded+=btoa(String.fromCharCode(...data.subarray(i,i+24576)));
    link.href="http://"+address+"/#face="+encoded;
    link.hidden=false;
  }
  function action() {
    const current=session?.slots?.[selectedSlot-1];
    const used=!!current?.packet.byteLength;
    const identical=used && sameFile(outgoing,current.packet);
    const button=el("send-install"),note=el("slot-note");
    note.classList.toggle("warning",used && !identical);
    note.textContent=!current?"All slots are occupied. Choose a face to replace.":
      identical?"This exact face is already in slot "+selectedSlot+".":
      used?"This browser will back up "+nameOf(current.packet)+" and verify the backup before replacing it.":"";
    button.disabled=!!session?.busy || !current || identical;
    button.textContent=!current?"Choose a slot":identical?"Already installed":
      used?"Replace "+nameOf(current.packet)+" in slot "+selectedSlot:"Install in slot "+selectedSlot;
  }
  function showSlots(link,installed) {
    const free=link.slots.filter(s=>!s.packet.byteLength);
    selectedSlot=installed ?? free[0]?.slot ?? null;
    el("slot-count").textContent=free.length+" of "+link.capacity+" empty";
    el("send-slots").replaceChildren(...link.slots.map(({slot,packet})=>{
      const row=label("label","");
      row.classList.toggle("empty",!packet.byteLength);
      const radio=document.createElement("input");
      radio.type="radio";
      radio.name="destination";
      radio.value=String(slot);
      radio.checked=selectedSlot===slot;
      radio.onchange=()=>{
        selectedSlot=slot;
        el("target-note").textContent="";
        action();
      };
      row.append(radio,label("small","Slot "+slot),label("span",nameOf(packet)));
      return row;
    }));
  }
  function updateDialog() {
    if(!outgoing) return;
    const paired=!!session?.paired,busy=!!session?.busy;
    el("send-pair").hidden=!!session;
    el("send-connected").hidden=!session;
    el("send-host").textContent=session?.address||"";
    el("send-sync").hidden=!paired;
    el("send-sync").disabled=busy;
    el("cancel").disabled=el("send-disconnect").disabled=!!session?.writing;
    el("send-picker").hidden=el("send-actions").hidden=!paired;
    for(const radio of el("send-slots").querySelectorAll("input")) radio.disabled=busy;
    if(paired) action();
    manualLink();
  }
  window.sendToClock=packet=>{
    if(session?.win?.closed) disconnect("Clock window closed.");
    outgoing=packet;
    el("send-name").textContent=nameOf(packet);
    el("target-note").textContent=session?.busy?"Checking slots…":"";
    if(session?.paired) showSlots(session);
    updateDialog();
    dialog.showModal();
    if(!session) el("address").focus();
    else el("send-slots").querySelector(":checked")?.focus();
  };
  el("address").oninput=manualLink;
  el("manual-send").ontoggle=manualLink;
  el("cancel").onclick=()=>dialog.close();
  dialog.oncancel=event=>{if(session?.writing) event.preventDefault();};
  dialog.onclose=()=>{
    outgoing=selectedSlot=null;
    el("send-pin").value="";
    el("manual-send").open=false;
    el("send-slots").replaceChildren();
    manualLink();
  };
  el("send-install").onclick=()=>replace(selectedSlot,outgoing);
  function disconnect(note) {
    const old=session;
    session=null;
    if(old) {
      old.channel?.close();
      old.win?.close();
      old.cancel?.();
    }
    el("send-slots").replaceChildren();
    selectedSlot=null;
    updateDialog();
    status(note);
  }
  el("send-disconnect").onclick=()=>disconnect("Disconnected.");
  window.addEventListener("pagehide",()=>disconnect(""));
  function rpc(link,slot,body,revision) {
    return new Promise((resolve,reject)=>{
      if(session!==link || link.win.closed) return reject(Error("Reopen Software and pair again."));
      const id=++sequence;
      const timer=setTimeout(()=>finish({error:"No reply. Check Software and refresh slots."}),75000);
      function finish(result) {
        clearTimeout(timer);
        link.cancel=null;
        link.channel.onmessage=null;
        if(result.error) reject(Error(result.error));
        else resolve(result);
      }
      link.cancel=()=>finish({error:"Disconnected."});
      link.channel.onmessage=e=>{if(e.data.id===id) finish(e.data);};
      link.channel.postMessage({id,slot,body,revision,code:link.code});
    });
  }
  function connect(link) {
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>done(Error("Keep Software open and allow the clock window. Firmware 0.6 is required.")),20000);
      function done(error) {
        clearTimeout(timer);
        window.removeEventListener("message",ready);
        link.cancel=null;
        if(error) reject(error); else resolve();
      }
      function ready(e) {
        if(e.origin!==link.origin || e.source!==link.win || e.data!=="sixty-ready" || link.channel) return;
        const {port1,port2}=new MessageChannel();
        link.channel=port1;
        port1.onmessage=e=>{
          if(!e.data?.ready) return;
          try {link.capacity=studioCapacity(e.data.capacity);done();}
          catch(error) {done(error);}
        };
        link.win.postMessage("sixty-studio",link.origin,[port2]);
      }
      link.cancel=()=>done(Error("Disconnected."));
      window.addEventListener("message",ready);
      link.win=window.open(link.origin+"/pair","_blank","popup,width=480,height=350");
      if(!link.win) done(Error("Allow the clock window in this browser and retry."));
    });
  }
  function database(action) {
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open("sixty-across-backups",1);
      open.onupgradeneeded=()=>open.result.createObjectStore("files",{autoIncrement:true});
      open.onerror=()=>reject(open.error);
      open.onsuccess=()=>{
        const db=open.result;
        const transaction=db.transaction("files","readwrite");
        const op=action(transaction.objectStore("files"));
        transaction.oncomplete=()=>{db.close();resolve(op.result);};
        transaction.onabort=()=>{db.close();reject(transaction.error);};
      };
    });
  }
  function download(raw) {
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([raw],{type:"application/octet-stream"}));
    a.download=nameOf(raw).toLowerCase().replaceAll(" ","-")+".ltface";
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  async function listBackups() {
    try {
      const files=await database(store=>store.getAll());
      el("history").hidden=!files.length;
      el("backups").replaceChildren(...files.reverse().map(f=>{
        const row=label("div","");
        row.append(label("strong",nameOf(f.bytes)),label("small","Slot "+f.slot+" · "+new Date(f.at).toLocaleString()));
        row.append(button("Download",()=>download(f.bytes)));
        return row;
      }));
    } catch {el("backups").textContent="Backups are unavailable in this browser. Paired replacements are disabled.";}
  }
  async function fetchSlot(link,slot) {
    const {packet,revision}=await rpc(link,slot);
    if(!(packet instanceof ArrayBuffer) || ![0,53,512,487936].includes(packet.byteLength) ||
        !/^"(empty|[a-f0-9]{8})"$/.test(revision) || (!packet.byteLength)!==(revision==='"empty"'))
      throw Error("Unexpected slot response. Nothing was replaced.");
    return {slot,packet,revision};
  }
  async function refresh(link) {
    const next=[];
    for(let slot=1;slot<=link.capacity;slot++) {
      status("Checking slot "+slot+" of "+link.capacity+"…");
      next.push(await fetchSlot(link,slot));
    }
    if(link!==session) return;
    link.slots=next;
    link.paired=true;
    if(outgoing) showSlots(link);
    status("Connected to "+link.address+". Keep Software open while installing.");
    if(dialog.open) el("target-note").textContent="";
    await listBackups();
  }
  async function run(link,task) {
    if(!link || link.busy) return;
    link.busy=true;
    updateDialog();
    try {await task();}
    catch(error) {
      if(link===session) disconnect(error.message+" Pair again to check the clock.");
    } finally {
      link.busy=false;
      link.writing=false;
      updateDialog();
    }
  }
  function newComponents(packet,firstKind) {
    const data=new Uint8Array(packet);
    if(data.length!==487936 || data[3]!==54) return false;
    for(let i=0;i<data[52];i++) if(data[54+i*13]>=firstKind) return true;
    return false;
  }
  function replace(slot,next) {
    const link=session;
    if(!link?.paired || !Number.isInteger(slot) || slot<1 || slot>link.capacity) return;
    return run(link,async ()=>{
      const prior=link.slots[slot-1];
      if(session!==link) return;
      if(sameFile(next,prior.packet)) return status("Already installed in slot "+slot+".");
      const target=prior.packet.byteLength?"Replace "+nameOf(prior.packet)+" with ":"Install ";
      if(!confirm(target+nameOf(next)+" in slot "+slot+" on "+link.address+"?"+
        (newComponents(next,15)?" These components need firmware 0.11.0-rc1 or later.":newComponents(next,11)?" These components need firmware 0.10.0-rc1 or later.":next.byteLength===487936 && new Uint8Array(next)[184]===77?" Motion requires firmware 0.8.0-rc1 or later.":"")+
        (prior.packet.byteLength?" A local backup of "+nameOf(prior.packet)+" will be saved first.":""))) return;
      link.writing=true;
      updateDialog();
      status("Verifying slot "+slot+"…");
      const check=await installVerified({
        prior,next,readSlot:()=>fetchSlot(link,slot),
        saveBackup:bytes=>database(store=>store.add({host:link.origin,slot,at:Date.now(),bytes})),
        readBackup:async key=>(await database(store=>store.get(key))).bytes,
        writeSlot:async (data,revision)=>{
          await listBackups();
          if(link!==session) throw Error("Disconnected.");
          status("Sending "+nameOf(data)+"…");
          await rpc(link,slot,data,revision);
          status("Checking the installed file in slot "+slot+"…");
        }
      });
      if(link!==session) return;
      link.slots[slot-1]=check;
      if(outgoing) showSlots(link,slot);
      status(nameOf(next)+" verified in slot "+slot+". Close Software on the clock.");
    });
  }
  el("send-sync").onclick=()=>run(session,()=>refresh(session));
  function pair(event) {
    event.preventDefault();
    if(session) return;
    const address=clockTarget(el("address").value);
    if(!address) return status("Enter the clock’s private IPv4 address.");
    const link=session={origin:"http://"+address,address,code:el("send-pin").value};
    el("send-pin").value="";
    el("manual-send").open=false;
    status("Connecting to "+address+"…");
    return run(link,async ()=>{await connect(link);await refresh(link);});
  }
  el("send-pair").onsubmit=pair;
  setInterval(()=>{
    if(session?.win?.closed) disconnect("Clock window closed.");
  },1500);
  listBackups();
})();
