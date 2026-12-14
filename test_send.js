"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const source=["transfer","device"].map(name=>
  fs.readFileSync(require.resolve("./static/js/"+name+".js"),"utf8")).join("\n");

function packet(name) {
  const bytes=new Uint8Array(name?512:0);
  if(name) bytes.set(new TextEncoder().encode("LTF2"+name.padEnd(12)));
  return bytes.buffer;
}

// Run the actual dialog and clock manager against a local message bridge.
function studio(names,capacity) {
  const fields=new Map(),events={},writes=[],prompts=[];
  const element=()=>({
    value:"",children:[],classList:{toggle(){},add(){},remove(){}},focus(){},setAttribute(){},removeAttribute(){},
    append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},
    querySelectorAll(){return this.children.map(row=>row.children[0]);},querySelector(){return null;},
    showModal(){this.open=true;},close(){this.open=false;this.onclose();}
  });
  const el=id=>{
    if(!fields.has(id)) fields.set(id,element());
    return fields.get(id);
  };
  const slots=Array.from({length:capacity||3},(_,i)=>({
    packet:packet(names[i]),revision:names[i]?'"00000001"':'"empty"'
  }));
  class MessageChannel {
    constructor() {
      this.port1=this.port2={close(){},postMessage({id,slot,body,revision,code}) {
        if(code!=="123456") return this.onmessage({data:{id,error:"Bad code."}});
        if(body) {
          assert.equal(revision,slots[slot-1].revision);
          writes.push(slot);
          slots[slot-1]={packet:body,revision:'"00000002"'};
        }
        this.onmessage({data:{id,...slots[slot-1]}});
      }};
    }
  }
  const window={
    addEventListener(key,fn){events[key]=fn;},removeEventListener(key){delete events[key];},
    open(url) {
      const win={close(){this.closed=true;},postMessage(msg,origin,[port]){
        port.onmessage({data:{ready:true,capacity}});
      }};
      queueMicrotask(()=>events.message({origin:new URL(url).origin,source:win,data:"sixty-ready"}));
      return win;
    }
  };
  const ctx={el,window,document:{createElement:element,getElementById:el},MessageChannel,TextDecoder,ArrayBuffer,Uint8Array,
    setInterval(){},setTimeout,clearTimeout,confirm:question=>{prompts.push(question);return true;}};
  vm.runInNewContext(source,ctx);
  const pair=(code="123456")=>{
    el("address").value="192.168.1.50";
    el("send-pin").value=code;
    return el("send-pair").onsubmit({preventDefault(){}});
  };
  const rows=()=>el("send-slots").children;
  window.sendToClock(packet("Dawn"));
  return {el,slots,rows,writes,prompts,window,pair,ctx};
}

test("Send lists installed faces, verifies the first free slot and reuses pairing",async()=>{
  const {el,rows,pair,writes,window}=studio(["One","Stillwater","Three","Four"],11);
  assert.equal(el("send-picker").hidden,true);
  await pair();
  assert.equal(el("send-pin").value,"");
  assert.equal(el("slot-count").textContent,"7 of 11 empty");
  assert.equal(rows().length,11);
  assert.equal(rows()[1].children[2].textContent,"Stillwater");
  assert.equal(rows()[4].children[2].textContent,"Empty");
  assert.equal(rows()[4].children[0].checked,true);
  assert.equal(el("send-install").textContent,"Install in slot 5");
  assert.deepEqual(writes,[]);
  await el("send-install").onclick();
  assert.deepEqual(writes,[5]);
  assert.match(el("target-note").textContent,/Dawn verified in slot 5/);
  assert.equal(rows()[4].children[2].textContent,"Dawn");
  assert.equal(el("send-install").disabled,true);
  el("cancel").onclick();
  window.sendToClock(packet("Dusk"));
  assert.equal(el("send-install").textContent,"Install in slot 6");
  el("send-disconnect").onclick();
  assert.equal(rows().length,0);
  assert.equal(el("send-pair").hidden,false);
});

test("a full legacy clock requires selection and a confirmed, verified backup",async()=>{
  const {el,pair,rows,ctx,writes}=studio(["One","Stillwater","Three"]);
  await pair();
  assert.equal(rows().length,3);
  assert.ok(rows().every(r=>!r.children[0].checked));
  assert.equal(el("send-install").disabled,true);
  rows()[1].children[0].onchange();
  assert.equal(el("send-install").textContent,"Replace Stillwater in slot 2");
  assert.match(el("slot-note").textContent,/back up Stillwater/);
  ctx.confirm=()=>false;
  await el("send-install").onclick();
  assert.deepEqual(writes,[]);
  ctx.confirm=()=>true;
  await el("send-install").onclick(); // IndexedDB is unavailable here
  assert.match(el("target-note").textContent,/backup could not be verified/);
  assert.deepEqual(writes,[]);
});

test("bad pairing codes and changed slots cannot lead to an unverified write",async()=>{
  const {el,pair,rows,writes,slots}=studio([],11);
  await pair("000000");
  assert.match(el("target-note").textContent,/Bad code/);
  assert.equal(rows().length,0);
  await pair();
  rows()[10].children[0].onchange();
  assert.equal(el("send-install").textContent,"Install in slot 11");
  slots[10]={packet:packet("Taken"),revision:'"00000002"'};
  await el("send-install").onclick();
  assert.match(el("target-note").textContent,/slot changed/);
  assert.deepEqual(writes,[]);
  assert.equal(el("send-picker").hidden,true);
});
