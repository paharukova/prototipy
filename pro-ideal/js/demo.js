/* Демо-версия: закрытые карточки проектов и плашка «откроется после договора» */
document.addEventListener('DOMContentLoaded', function(){
  var grid = document.getElementById('projects');
  if (grid && window.DEMO_LOCKED_CARDS) grid.insertAdjacentHTML('beforeend', window.DEMO_LOCKED_CARDS);
  var modal = document.getElementById('lockModal');
  function open(e){ e.preventDefault(); modal.classList.add('on'); }
  modal.addEventListener('click', function(e){ if (e.target === modal || e.target.closest('[data-close]')) modal.classList.remove('on'); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') modal.classList.remove('on'); });
  document.addEventListener('click', function(e){
    var a = e.target.closest('a'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (a.hasAttribute('data-lock') || /^(kuhni|proekty|proekt|politika|soglasie)\.html/.test(h)) open(e);
  });
});
