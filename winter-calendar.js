(()=>{
 const config=window.MR_GAME_CONFIG?.festival||{};
 const ranges={
  winter:['2026-12-10',config.winterEnd||'2027-01-20'],
  newyear:[config.start||'2026-12-21',config.end||'2027-01-10']
 };
 function at(value){return new Date(value+'T00:00:00')}
 function range(id,now=new Date()){
  const [from,to]=ranges[id];
  const start=at(from),end=at(to);
  end.setDate(end.getDate()+1);
  return {start,end,open:location.search==='?test'||(now>=start&&now<end)};
 }
 window.WinterCalendar={ranges,range};
 document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const winter=button.matches('[data-event-buy],[data-event-path],[data-winter-week-path],[data-winter-milestone],[data-winter-cost],.winter-pack-buy,#eventMatchPlay,[data-icepack="0"],[data-icepack="2"],[data-prize^="I"]');
  const newyear=button.matches('[data-ny-gift],[data-ny-jan-choice],[data-ny-pass-claim],[data-icepack="1"],[data-prize^="N"],#newYearPack,#newYearPackBuy,#newYearPlayerPack')||!!button.closest('#newyear .newyear-shop-grid');
  if((winter&&!range('winter').open)||(newyear&&!range('newyear').open)){
   event.preventDefault();
   event.stopImmediatePropagation();
   typeof toast==='function'&&toast('Событие недоступно. Проверь даты в календаре.');
  }
 },true);
})();
