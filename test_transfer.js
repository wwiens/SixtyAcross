"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {installVerified}=require("./static/js/transfer.js");

function example(length=487936) {
  const original=new Uint8Array(length).fill(35).buffer;
  const prior={packet:original,revision:"before"};
  const next=new Uint8Array(512).fill(94).buffer;
  const clock={slot:prior,writes:0};
  const backups=[];
  const io={prior,next,readSlot:async()=>clock.slot,
    saveBackup:async data=>backups.push(data.slice(0))-1,
    readBackup:async key=>backups[key],
    writeSlot:async(data,revision)=>{
      assert.equal(clock.slot.revision,revision,"stale revision");
      if(clock.slot.packet.byteLength) assert.deepEqual(backups.at(-1),clock.slot.packet);
      clock.writes++;
      clock.slot={packet:data,revision:"after"+clock.writes};
    }};
  return {io,backups,clock};
}
for(const size of [0,53,512,487936]) {
  test("replace and restore, prior size "+size,async()=>{
    const {io,backups,clock}=example(size);
    const result=await installVerified(io);
    assert.deepEqual(result.packet,io.next);
    assert.equal(backups.length,size?1:0);
    if(size) {
      await installVerified({...io,prior:result,next:backups[0]});
      assert.deepEqual(clock.slot.packet,io.prior.packet);
      assert.deepEqual(backups[1],io.next);
    }
  });
}
test("failure to store or read back the backup stops a replacement",async()=>{
  const {io,clock}=example();
  await assert.rejects(installVerified({...io,saveBackup:async()=>{throw Error("quota");}}),/backup/);
  await assert.rejects(installVerified({...io,readBackup:async()=>new ArrayBuffer(8)}),/backup/);
  assert.equal(clock.writes,0);
});
test("a change before or during backup stops a replacement",async()=>{
  const {io,clock}=example();
  clock.slot={...io.prior,revision:"other"};
  await assert.rejects(installVerified(io),/changed/);
  clock.slot={...io.prior};
  await assert.rejects(installVerified({...io,saveBackup:async data=>{
    clock.slot.revision="other";
    return io.saveBackup(data);
  }}),/stale/);
  assert.equal(clock.writes,0);
});
test("bad readback after a write retains the original",async()=>{
  const {io,backups}=example();
  await assert.rejects(installVerified({...io,writeSlot:async()=>{}}),/expected/);
  assert.deepEqual(backups[0],io.prior.packet);
});

test("pairing accepts only supported storage layouts, including legacy clocks",()=>{
  const {studioCapacity}=require("./static/js/transfer.js");
  assert.equal(studioCapacity(),3);
  assert.equal(studioCapacity(3),3);
  assert.equal(studioCapacity(11),11);
  for(const count of [null,0,4,"11",12,Infinity]) assert.throws(()=>studioCapacity(count));
});
