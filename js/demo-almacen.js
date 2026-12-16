(() => {
  "use strict";
  const products = [
    {id:"SEM-001", name:"Semillas de lechuga", category:"Semillas", description:"Semillas hortícolas para almácigos y huertas.", unit:"Sobre de 5 g", price:120, x:0, y:0},
    {id:"FER-001", name:"Fertilizante granulado", category:"Fertilizantes", description:"Nutrición para cultivos y preparación de suelos.", unit:"Bolsa de 25 kg", price:1490, x:50, y:0},
    {id:"HER-001", name:"Tijera de poda", category:"Herramientas", description:"Tijera manual para mantenimiento y poda de plantas.", unit:"Unidad", price:890, x:100, y:0},
    {id:"RIE-001", name:"Cinta de riego por goteo", category:"Riego", description:"Para sistemas de riego localizado en huertas y cultivos.", unit:"Rollo de 100 m", price:1250, x:0, y:100},
    {id:"SEM-002", name:"Bandeja de almácigo", category:"Semillas", description:"Bandeja reutilizable para la germinación de plantines.", unit:"Bandeja de 72 celdas", price:260, x:50, y:100},
    {id:"EQU-001", name:"Botas de goma", category:"Indumentaria", description:"Calzado impermeable para el trabajo rural.", unit:"Par", price:1180, x:100, y:100}
  ];
  const $ = id => document.getElementById(id);
  const store = document.body.dataset.mode === "store";
  const money = value => new Intl.NumberFormat("es-UY",{style:"currency",currency:"UYU",maximumFractionDigits:0}).format(value);
  const normalized = value => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const storageKey = "sfda-demo-cart-v1";
  let category = "Todas", query = "", showPrices = true, cart = {};
  let toastTimer;
  if(store){
    try{
      const saved = JSON.parse(localStorage.getItem(storageKey)||"{}");
      if(saved && typeof saved === "object"){
        products.forEach(p => {const n=saved[p.id]; if(Number.isInteger(n)&&n>0&&n<=99) cart[p.id]=n;});
      }
    }catch{}
  }
  const cats=["Todas",...new Set(products.map(p=>p.category))];
  function renderCategories(){
    $("categories").innerHTML=cats.map(c => `<button type="button" class="category" data-category="${c}" aria-pressed="${c===category}">${c}</button>`).join("");
  }
  function renderProducts(){
    const filtered=products.filter(p=>(category==="Todas"||p.category===category)&&normalized([p.name,p.category,p.description,p.unit,p.id].join(" ")).includes(normalized(query.trim())));
    $("result-count").textContent=`${filtered.length} de ${products.length} productos`;
    $("clear-filters").hidden=category==="Todas"&&!query;
    $("products").innerHTML=filtered.length?filtered.map(p=>`<article class="product-card">
      <div class="product-image" role="img" aria-label="Imagen ilustrativa de ${p.name}" style="--x:${p.x}%;--y:${p.y}%"></div>
      <div class="product-body"><span class="product-category">${p.category}</span><h3>${p.name}</h3><p>${p.description}</p><div class="presentation"><strong>Presentación:</strong> ${p.unit}</div>
      ${store?`${showPrices?`<div class="price">${money(p.price)}</div>`:""}<button type="button" class="button primary add-button" data-add="${p.id}" aria-label="Agregar ${p.name} al pedido">+ Agregar al pedido</button>`:""}</div>
      </article>`).join(""):`<div class="empty">No hay productos que coincidan con tu búsqueda.</div>`;
  }
  $("categories").addEventListener("click",e=>{
    const button=e.target.closest("[data-category]");if(!button)return;
    category=button.dataset.category;
    renderCategories();renderProducts();
    [...$("categories").children].find(b=>b.dataset.category===category)?.focus();
  });
  $("search").addEventListener("input",e=>{query=e.target.value;renderProducts();});
  $("clear-filters").addEventListener("click",()=>{query="";category="Todas";$("search").value="";renderCategories();renderProducts();$("search").focus();});
  renderCategories();renderProducts();
  if(!store)return;
  const lines=()=>products.filter(p=>cart[p.id]>0);
  const total=()=>lines().reduce((sum,p)=>sum+p.price*cart[p.id],0);
  const count=()=>lines().reduce((sum,p)=>sum+cart[p.id],0);
  function save(){try{localStorage.setItem(storageKey,JSON.stringify(cart));}catch{}}
  function renderPreview(){
    const parts=["DEMO — Solicitud de pedido SFDA (no enviar al almacén)","",...lines().map(p=>`${cart[p.id]} × ${p.name} — ${p.unit}${showPrices?` — ${money(p.price*cart[p.id])}`:""}`)];
    if(showPrices)parts.push("",`Total estimado: ${money(total())} UYU`);
    if($("customer-name").value.trim())parts.push("",`Nombre: ${$("customer-name").value.trim()}`);
    if($("order-note").value.trim())parts.push(`Observaciones: ${$("order-note").value.trim()}`);
    parts.push("","Productos y precios ilustrativos. Pedido de prueba, sin validez comercial.");
    const message=parts.join("\n");
    $("order-preview").textContent=message;
    $("wa-link").href="https://wa.me/?text="+encodeURIComponent(message);
    $("mail-link").href="mailto:?subject="+encodeURIComponent("DEMO — Pedido Almacén Rural SFDA")+"&body="+encodeURIComponent(message);
  }
  function renderCart(){
    const n=count();$("cart-count").textContent=n;
    $("cart-lines").innerHTML=n?lines().map(p=>`<div class="cart-line">
      <div><h3>${p.name}</h3><p>${p.unit}</p></div>
      <div class="quantity"><button type="button" data-change="-1" data-id="${p.id}" aria-label="Restar una unidad de ${p.name}">−</button><span>${cart[p.id]}</span><button type="button" data-change="1" data-id="${p.id}" aria-label="Sumar una unidad de ${p.name}" ${cart[p.id]>=99?"disabled":""}>+</button></div>
      <button type="button" class="text-button remove-button" data-change="remove" data-id="${p.id}">Quitar</button>${showPrices?`<span class="line-price">${money(p.price*cart[p.id])}</span>`:""}
    </div>`).join(""):"<p class='empty'>Tu pedido está vacío. Agregá productos para comenzar.</p>";
    $("cart-total").innerHTML=n?`<span>${n} ${n===1?"unidad":"unidades"}</span>${showPrices?`<strong>${money(total())}</strong>`:""}`:"";
    $("checkout").hidden=!n;
    $("copy-status").textContent="";
    if(n)renderPreview();
  }
  function change(id,step){
    const current=cart[id]||0, next=step==="remove"?0:Math.min(99,Math.max(0,current+step));
    if(next)cart[id]=next;else delete cart[id];
    save();renderCart();
  }
  $("products").addEventListener("click",e=>{
    const b=e.target.closest("[data-add]");if(!b)return;
    const p=products.find(p=>p.id===b.dataset.add);
    const full=(cart[p.id]||0)>=99;
    change(p.id,1);
    $("toast").textContent=full?"Máximo de 99 unidades por producto.":`${p.name} agregado al pedido`;
    $("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,2400);
  });
  $("cart-lines").addEventListener("click",e=>{
    const b=e.target.closest("[data-change]");if(!b)return;
    const {id,change:step}=b.dataset;
    change(id,step==="remove"?step:Number(step));
    const next=[...$("cart-lines").querySelectorAll("[data-change]")].find(x=>x.dataset.id===id&&x.dataset.change===step&&!x.disabled);
    (next||$("close-cart")).focus();
  });
  $("open-cart").addEventListener("click",()=>{$("cart-dialog").showModal();renderCart();});
  $("close-cart").addEventListener("click",()=>$("cart-dialog").close());
  $("cart-dialog").addEventListener("click",e=>{if(e.target===$("cart-dialog"))$("cart-dialog").close();});
  $("show-prices").addEventListener("change",e=>{showPrices=e.target.checked;renderProducts();renderCart();});
  $("customer-name").addEventListener("input",renderPreview);
  $("order-note").addEventListener("input",renderPreview);
  $("copy-order").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText($("order-preview").textContent);$("copy-status").textContent="Pedido copiado.";}
    catch{ $("copy-status").textContent="Seleccioná y copiá el resumen de arriba."; }
  });
  renderCart();
})();
