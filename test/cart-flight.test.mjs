import {test} from 'node:test';
import assert from 'node:assert/strict';
import {visibleCenter,flightGeometry} from '../src/utils/cartFlightGeometry.js';
const bounds={x:0,y:24,w:393,h:810};
test('photo clipped by scrolling starts at visible image center',()=>{
 const source={x:20,y:-100,w:140,h:200};
 assert.deepEqual(visibleCenter(source,bounds),{x:90,y:62});
 const flight=flightGeometry({bounds,source,target:{x:180,y:782,w:25,h:25}});
 assert.deepEqual(flight.start,{x:90,y:62});assert.deepEqual(flight.end,{x:192.5,y:794.5});
});
test('offscreen detail image uses visible add button',()=>{
 const flight=flightGeometry({bounds,source:{x:15,y:-500,w:360,h:200},fallback:{x:15,y:480,w:360,h:48},defaultTarget:{x:196.5,y:790}});
 assert.deepEqual(flight.start,{x:195,y:504});assert.equal(flight.size,64);
});
test('native measurement failure can still animate from actual touch',()=>{
 const flight=flightGeometry({bounds,touch:{x:90,y:480},defaultTarget:{x:196.5,y:790}});
 assert.deepEqual(flight.start,{x:90,y:480});assert.equal(flight.size,76);
});
