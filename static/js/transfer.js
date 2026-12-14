"use strict";
// Storage and transport are injected to exercise each failure boundary offline.
// Firmware through 0.8 sends only {ready:true}. Never probe missing slots.
function studioCapacity(value) {
  if(value===undefined || value===3) return 3;
  if(value===11) return 11;
  throw Error("Unexpected slot count from the clock.");
}
function sameFile(a,b) {
  const before=new Uint8Array(a),after=new Uint8Array(b);
  return before.length===after.length && before.every((v,i)=>v===after[i]);
}
async function installVerified({prior,next,readSlot,saveBackup,readBackup,writeSlot}) {
  const current=await readSlot();
  const revision=current.revision;
  if(current.revision!==prior.revision || !sameFile(current.packet,prior.packet))
    throw Error("The slot changed. Nothing was replaced.");
  if(current.packet.byteLength) {
    try {
      const key=await saveBackup(current.packet);
      const saved=await readBackup(key);
      if(!sameFile(saved,current.packet)) throw Error();
    } catch {
      throw Error("Local backup could not be verified. Nothing was replaced.");
    }
  }
  // The clock compares this revision again immediately before writing.
  await writeSlot(next,revision);
  const check=await readSlot();
  if(!sameFile(check.packet,next)) throw Error("The clock did not return the expected file.");
  return check;
}
if(typeof module!=="undefined") module.exports={installVerified,studioCapacity};
