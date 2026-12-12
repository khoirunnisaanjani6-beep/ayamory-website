// Data menu disimpan sebagai object agar mudah dikelola.
const products = [
  {id:1,name:"Ayam Geprek",category:"makanan",price:18000,description:"Ayam crispy dengan sambal pilihan.",image:"image/ayamgeprek.jpg",tag:"Best seller"},
  {id:2,name:"Chicken Wings",category:"makanan",price:20000,description:"Sayap ayam gurih dengan bumbu lezat.",image:"image/chickenwings.jpg",tag:"Favorite"},
  {id:3,name:"Chicken Rice Bowl",category:"makanan",price:22000,description:"Nasi dan ayam dalam satu mangkuk.",image:"image/ricebowl.jpg",tag:"Recommended"},
  {id:4,name:"Paket Ayam",category:"makanan",price:25000,description:"Paket ayam lengkap dengan nasi.",image:"image/paketayam.jpg",tag:"Value meal"},
  {id:5,name:"Es Teh",category:"minuman",price:5000,description:"Es teh manis yang segar.",image:"image/esteh.jpg",tag:"Refreshing"}
];

const rupiah = value => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(value);
const getCart = () => JSON.parse(localStorage.getItem("ayamoryCart") || "[]");
const saveCart = cart => { localStorage.setItem("ayamoryCart",JSON.stringify(cart)); updateCartBadges(); };
function updateCartBadges(){
  const cart=getCart();
  const count=cart.reduce((sum,item)=>sum+item.qty,0);
  document.querySelectorAll(".cart-count").forEach(el=>el.textContent=count);
  const items=document.getElementById("cartItems");
  const total=document.getElementById("cartTotal");
  if(items) items.textContent=count;
  if(total) total.textContent="Total sementara: "+rupiah(cart.reduce((sum,item)=>sum+item.price*item.qty,0));
}
function addToCart(id){
  const product=products.find(item=>item.id===id);
  const cart=getCart();
  const existing=cart.find(item=>item.id===id);
  if(existing) existing.qty+=1;
  else cart.push({...product,qty:1});
  saveCart(cart);
  const notice=document.getElementById("cartNotice");
  if(notice){notice.textContent=product.name+" ditambahkan ke keranjang ♡";notice.classList.add("show");}
}
function renderMenu(list=products){
  const grid=document.getElementById("menuGrid");
  if(!grid)return;
  grid.innerHTML=list.map(product=>`
    <article class="product-card menu-card">
      <img src="${product.image}" alt="${product.name}">
      <div class="product-info">
        <span class="product-tag">${product.tag}</span>
        <h3>${product.name}</h3><p>${product.description}</p>
        <strong>${rupiah(product.price)}</strong>
        <button class="btn btn-primary add-btn" data-add="${product.id}">+ Tambah ke keranjang</button>
      </div>
    </article>`).join("");
  document.getElementById("emptyMenu").hidden=list.length!==0;
}
function renderCheckout(){
  const box=document.getElementById("checkoutItems");
  if(!box)return;
  const cart=getCart();
  if(!cart.length){box.innerHTML='<p class="empty-cart">Keranjang kamu masih kosong. Yuk pilih menu dulu!</p>'; }
  else{
    box.innerHTML=cart.map(item=>`
      <div class="checkout-item">
        <img src="${item.image}" alt="${item.name}">
        <div><strong>${item.name}</strong><small>${rupiah(item.price)} × ${item.qty}</small>
          <div class="qty-control"><button data-qty="${item.id}" data-change="-1" aria-label="Kurangi">−</button><span>${item.qty}</span><button data-qty="${item.id}" data-change="1" aria-label="Tambah">+</button></div>
        </div>
        <div><span class="item-price">${rupiah(item.price*item.qty)}</span><br><button class="remove-item" data-remove="${item.id}">Hapus</button></div>
      </div>`).join("");
  }
  const total=cart.reduce((sum,item)=>sum+item.price*item.qty,0);
  document.getElementById("checkoutSubtotal").textContent=rupiah(total);
  document.getElementById("checkoutTotal").textContent=rupiah(total);
  updateCartBadges();
}
function renderHistory(){
  const box=document.getElementById("transactionHistory");
  if(!box)return;
  const history=JSON.parse(localStorage.getItem("ayamoryHistory")||"[]");
  box.innerHTML=history.length?history.map(order=>`
    <article class="history-entry"><strong>${order.code} · ${order.name}</strong>
      <p>${order.items} item · ${rupiah(order.total)}</p><small>${order.date} · Pesanan tersimpan</small></article>`).join(""):'<p class="empty-history">Belum ada transaksi. Pesanan yang berhasil dibuat akan muncul di sini.</p>';
}
document.addEventListener("DOMContentLoaded",()=>{
  updateCartBadges();
  renderMenu();
  renderCheckout();
  renderHistory();

  const toggle=document.querySelector(".nav-toggle");
  if(toggle)toggle.addEventListener("click",()=>{
    const links=document.querySelector(".nav-links");
    links.classList.toggle("open");
    toggle.setAttribute("aria-expanded",links.classList.contains("open"));
  });

  const grid=document.getElementById("menuGrid");
  if(grid)grid.addEventListener("click",event=>{
    const button=event.target.closest("[data-add]");
    if(button)addToCart(Number(button.dataset.add));
  });

  // jQuery digunakan untuk interaksi filter kategori menu.
  if(window.jQuery){
    $(".filter-btn").on("click",function(){
      $(".filter-btn").removeClass("active");
      $(this).addClass("active");
      const category=$(this).data("category");
      const keyword=(document.getElementById("menuSearch")?.value||"").toLowerCase();
      const filtered=products.filter(item=>(category==="all"||item.category===category)&&item.name.toLowerCase().includes(keyword));
      renderMenu(filtered);
    });
  }
  const search=document.getElementById("menuSearch");
  if(search)search.addEventListener("input",()=>{
    const category=document.querySelector(".filter-btn.active")?.dataset.category||"all";
    const keyword=search.value.toLowerCase();
    renderMenu(products.filter(item=>(category==="all"||item.category===category)&&(item.name.toLowerCase().includes(keyword)||item.description.toLowerCase().includes(keyword))));
  });

  const checkout=document.getElementById("checkoutItems");
  if(checkout)checkout.addEventListener("click",event=>{
    const qtyButton=event.target.closest("[data-qty]");
    const removeButton=event.target.closest("[data-remove]");
    let cart=getCart();
    if(qtyButton){
      const id=Number(qtyButton.dataset.qty),change=Number(qtyButton.dataset.change);
      cart=cart.map(item=>item.id===id?{...item,qty:item.qty+change}:item).filter(item=>item.qty>0);
      saveCart(cart);renderCheckout();
    }
    if(removeButton){
      cart=cart.filter(item=>item.id!==Number(removeButton.dataset.remove));
      saveCart(cart);renderCheckout();
    }
  });

  const form=document.getElementById("checkoutForm");
  if(form)form.addEventListener("submit",event=>{
    event.preventDefault();
    const name=document.getElementById("customerName").value.trim();
    const phone=document.getElementById("customerPhone").value.trim();
    const note=document.getElementById("customerNote").value.trim();
    const message=document.getElementById("formMessage");
    const cart=getCart();
    if(!name||!phone){message.textContent="Nama dan nomor HP wajib diisi.";message.className="form-message error";return;}
    if(!/^08[0-9]{8,13}$/.test(phone)){message.textContent="Nomor HP harus diawali 08 dan berisi 10–15 digit.";message.className="form-message error";return;}
    if(!cart.length){message.textContent="Keranjang masih kosong. Silakan pilih menu terlebih dahulu.";message.className="form-message error";return;}
    const total=cart.reduce((sum,item)=>sum+item.price*item.qty,0);
    const history=JSON.parse(localStorage.getItem("ayamoryHistory")||"[]");
    const order={code:"AYM-"+Date.now().toString().slice(-6),name,phone,note,items:cart.reduce((sum,item)=>sum+item.qty,0),total,date:new Date().toLocaleString("id-ID")};
    history.unshift(order);
    localStorage.setItem("ayamoryHistory",JSON.stringify(history));
    localStorage.removeItem("ayamoryCart");
    form.reset();saveCart([]);renderCheckout();renderHistory();
    message.textContent="Pesanan berhasil dibuat! Terima kasih sudah memilih AYAMORY ♡";
    message.className="form-message success";
  });
});
