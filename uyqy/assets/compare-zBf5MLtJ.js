import{O as e,_ as t,b as n,n as r,t as i,y as a}from"./pricing-Lm3303xV.js";import{i as o,n as s,r as c}from"./ui-Bfx1Rxgo.js";function l(){return a.map(n=>{let r={base:n.base,model:n.id,height:n.H,a:null,b:null,firmFoam:null},i=e({...t,...r});return{id:n.id,patch:r,r:i,label:`${n.name}, ${n.H} см`}})}function u(e){return e.model}function d(e,t,{onPickLabel:a=`Выбрать`}={}){let u=l(),d=e.map(e=>u.find(t=>t.id===e)).filter(Boolean),f=e=>u.map(t=>`<option value="${t.id}" ${t.id===e?`selected`:``}>${s(t.label)}</option>`).join(``),p=e=>d.map((t,n)=>`<td>${e(t,n)}</td>`).join(``);return`<div class="cmp-wrap"><table class="cmp">
    <thead><tr><th scope="col"><span class="sr-only">Параметр</span></th>${d.map((e,t)=>`<th scope="col"><label class="sr-only" for="cmp-${t}">Модель ${t+1}</label><select id="cmp-${t}" data-cmp="${t}">${f(e.id)}</select></th>`).join(``)}</tr></thead>
    <tbody>
      <tr><th scope="row">Разрез</th>${p(e=>o(e.r.layers,{w:220,h:e.r.height<10?18:Math.max(30,e.r.height*2.4),label:e.label}))}</tr>
      <tr><th scope="row">Высота</th>${p(e=>`${e.r.height} см`)}</tr>
      <tr><th scope="row">Жёсткость</th>${p(e=>e.r.firm[0]===e.r.firm[1]?c(e.r.firm[0],`Обе стороны`):c(e.r.firm[0],`Сторона А`)+c(e.r.firm[1],`Сторона Б`))}</tr>
      <tr><th scope="row">Состав сверху вниз</th>${p(e=>s(n(e.r)))}</tr>
      <tr><th scope="row">Цена ${t}×200</th>${p(e=>`<span class="cmp-price">${r(i(e.r,t,200).price)}</span>`)}</tr>
      <tr><th scope="row"></th>${p(e=>`<button type="button" class="btn btn-line btn-sm" data-pick="${e.id}">${a}</button>`)}</tr>
    </tbody></table></div>`}export{d as n,u as r,l as t};