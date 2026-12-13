/* =========================================
   main.js - 메인 페이지
   ========================================= */

// 1. 지역 선택 상자에 시도 목록 넣기
var sidoSelect = document.getElementById('sido-select');
uniqueValues('sido').forEach(function (sido) {
  sidoSelect.innerHTML += '<option value="' + sido + '">' + sido + '</option>';
});

// 2. 업종 바로가기 버튼 만들기
var categoryGrid = document.getElementById('category-grid');
uniqueValues('category').forEach(function (category) {
  categoryGrid.innerHTML +=
    '<a href="list.html?category=' + encodeURIComponent(category) + '">' + category + '</a>';
});

// 3. 업소가 많은 지역 TOP 5 (CSS 막대그래프)
var counts = {};
STORES.forEach(function (store) {
  counts[store.sido] = (counts[store.sido] || 0) + 1;
});

// { 서울: 10, 부산: 5 } → [['서울', 10], ['부산', 5]] 로 바꾼 뒤 많은 순 정렬
var ranking = Object.entries(counts).sort(function (a, b) {
  return b[1] - a[1];
}).slice(0, 5);

var max = ranking.length ? ranking[0][1] : 1;
var miniBars = document.getElementById('mini-bars');
ranking.forEach(function (row) {
  var width = Math.round((row[1] / max) * 70); // 가장 긴 막대 = 70%
  miniBars.innerHTML +=
    '<div class="mini-bar">' +
      '<span class="name">' + row[0] + '</span>' +
      '<span class="bar" style="width:' + width + '%"></span>' +
      '<span class="count">' + row[1].toLocaleString() + '곳</span>' +
    '</div>';
});
miniBars.innerHTML += '<p class="note">자세히 보기 →</p>';
