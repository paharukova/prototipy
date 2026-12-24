/* Демо-версия: плашка «откроется после договора» и закрытые карточки */
(function(){
const d=document.getElementById("lock"),I='<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4"/></svg>';
window.openLock=()=>d.showModal();
const ul=document.getElementById("works");
LOCKED.forEach((n,i)=>ul.insertAdjacentHTML("beforeend",`<li class="lock"><button type="button" data-lock><div class="ph"><img src="img/blur/r${i}.webp" alt="" loading="lazy"><span class="lock-tag">${I}После договора</span></div><b>${n}</b><small>Фото и описание закрыты</small></button></li>`));
[18,45,90].forEach(x=>document.getElementById("track").insertAdjacentHTML("beforeend",`<button type="button" class="tl" data-lock style="left:${x}%" aria-label="Цена откроется после договора">${I}</button>`));
document.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-close]"))return d.close();if(e.target.closest("[data-lock]")){e.preventDefault();openLock()}});
dispatchEvent(new Event("resize"));
})();
