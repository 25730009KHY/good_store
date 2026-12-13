/* =========================================
   stats.js - 지역별 현황 페이지
   시도별로 가게 수를 세어 Chart.js 막대 차트로 표시
   ========================================= */

// 1. 시도별 가게 수 세기
var sidoCounts = {};
STORES.forEach(function (store) {
  sidoCounts[store.sido] = (sidoCounts[store.sido] || 0) + 1;
});

// 많은 순으로 정렬
var rows = Object.entries(sidoCounts).sort(function (a, b) { return b[1] - a[1]; });
var labels = rows.map(function (row) { return row[0]; });
var values = rows.map(function (row) { return row[1]; });

// 2. 막대 차트 그리기
var chart = new Chart(document.getElementById('chart'), {
  type: 'bar',
  data: {
    labels: labels,
    datasets: [{
      label: '착한가격업소 수',
      data: values,
      backgroundColor: '#1F7A4D'
    }]
  },
  options: {
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
    // 막대를 누르면 그 지역 목록으로 이동
    onClick: function (event, elements) {
      if (elements.length > 0) {
        var sido = labels[elements[0].index];
        location.href = 'list.html?sido=' + encodeURIComponent(sido);
      }
    }
  }
});

// 3. 업종별 비율 요약 문장 만들기
var categoryCounts = {};
STORES.forEach(function (store) {
  categoryCounts[store.category] = (categoryCounts[store.category] || 0) + 1;
});
var topCategory = Object.entries(categoryCounts).sort(function (a, b) { return b[1] - a[1]; })[0];
var percent = Math.round((topCategory[1] / STORES.length) * 100);

document.getElementById('summary').innerHTML =
  '전국 착한가격업소는 모두 <strong>' + STORES.length.toLocaleString() + '곳</strong>이며, ' +
  '가장 많은 지역은 <strong>' + labels[0] + '</strong>(' + values[0].toLocaleString() + '곳)입니다. ' +
  '업종은 <strong>' + topCategory[0] + '</strong>이 전체의 ' + percent + '%로 가장 많습니다.';

document.getElementById('data-date-2').textContent = DATA_DATE;
