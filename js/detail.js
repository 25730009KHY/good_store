/* =========================================
   detail.js - 가게 상세 페이지
   주소의 ?id=값 으로 가게를 찾아 정보를 보여줌
   ========================================= */

var detailEl = document.getElementById('detail');
var store = findStore(getParam('id'));

if (!store) {
  // 잘못된 주소로 들어온 경우
  detailEl.innerHTML =
    '<div class="empty"><p>가게 정보를 찾을 수 없습니다.</p>' +
    '<a href="list.html" class="btn">가게 목록으로</a></div>';
} else {
  document.title = store.name + ' | 착한가게 찾기';

  // (2) 대표 품목과 가격 목록
  var menuHtml = store.items.map(function (item) {
    return '<li><span>' + item.name + '</span><span class="price">' + formatPrice(item.price) + '</span></li>';
  }).join('');

  detailEl.innerHTML =
    // (1) 가게 이름과 업종
    '<div class="detail-box">' +
      '<span class="tag">' + store.category + '</span>' +
      '<h2>' + store.name + '</h2>' +
      '<p class="meta">' + store.sido + ' ' + store.sigungu + '</p>' +
    '</div>' +

    '<div class="detail-box">' +
      '<h3>대표 품목</h3>' +
      '<ul class="menu-list">' + (menuHtml || '<li>등록된 품목이 없습니다.</li>') + '</ul>' +
    '</div>' +

    // (3) 주소·연락처
    '<div class="detail-box">' +
      '<table class="info-table">' +
        '<tr><th>주소</th><td>' + store.address + '</td></tr>' +
        // 연락처가 있는 데이터일 때만 줄을 보여줌
        (store.phone ? '<tr><th>연락처</th><td>' + store.phone + '</td></tr>' : '') +
      '</table>' +
    '</div>' +

    // (4) 즐겨찾기, 지도
    '<div class="detail-actions">' +
      '<button class="btn" id="fav-btn"></button>' +
      '<a class="btn btn-line" target="_blank" href="' + kakaoMapLink(store) + '">카카오맵에서 보기</a>' +
    '</div>';

  // 즐겨찾기 버튼 글자를 현재 상태에 맞게 바꾸기
  var favBtn = document.getElementById('fav-btn');
  function updateFavButton() {
    favBtn.textContent = isFavorite(store.id) ? '★ 즐겨찾기 해제' : '☆ 즐겨찾기';
  }
  favBtn.addEventListener('click', function () {
    toggleFavorite(store.id);
    updateFavButton();
  });
  updateFavButton();
}
