// ==========================
// 1️⃣ VWorld 타일
// ==========================
const vworldLayer = new ol.layer.Tile({
    source: new ol.source.XYZ({
        url: 'https://api.vworld.kr/req/wmts/1.0.0/9C10E60A-7090-31D8-A727-9E87A2899797/Base/{z}/{y}/{x}.png'
    })
});

// ==========================
// 2️⃣ 마커 레이어
// ==========================
const markerSource = new ol.source.Vector();
const markerLayer = new ol.layer.Vector({
    source: markerSource,
    style: new ol.style.Style({
        image: new ol.style.Icon({
            src: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
            scale: 0.07,
            anchor: [0.5, 1]
        })
    })
});

// ==========================
// 3️⃣ 경로 레이어
// ==========================
const routeSource = new ol.source.Vector();
const routeLayer = new ol.layer.Vector({
    source: routeSource,
    style: new ol.style.Style({
        stroke: new ol.style.Stroke({
            color: '#FF0000',
            width: 3
        })
    })
});

// ==========================
// 4️⃣ 지도 생성
// ==========================
const map = new ol.Map({
    target: 'map',
    layers: [vworldLayer, routeLayer, markerLayer],
    view: new ol.View({
        center: ol.proj.fromLonLat([127.1293, 37.4119]),
        zoom: 13
    })
});

// ==========================
// 5️⃣ 팝업
// ==========================
const popup = document.createElement('div');
popup.className = 'popup';
const overlay = new ol.Overlay({
    element: popup,
    positioning: 'bottom-center',
    offset: [0, -10]
});
map.addOverlay(overlay);

// ==========================
// 6️⃣ 서버 프록시로 주소 조회
// ==========================
function getAddress(lon, lat, callback) {
    fetch(`/getAddress?lon=${lon}&lat=${lat}`)
        .then(res => res.json())
        .then(data => {
            if (data.response && Array.isArray(data.response.result) && data.response.result.length > 0) {
                const text = data.response.result[0].text;
                callback(text);
            } else {
                callback('주소 정보 없음');
            }
        })
        .catch(() => callback('주소 조회 실패'));
}

// ==========================
// ⭐ 6-1️⃣ DB 마커 불러오기 (추가된 부분)
// ==========================
fetch('/db/test')
    .then(res => res.json())
    .then(data => {
        data.forEach(row => {
            const lon = row.lon;
            const lat = row.lat;

            const feature = new ol.Feature({
                geometry: new ol.geom.Point(
                    ol.proj.fromLonLat([lon, lat])
                ),
                address: row.address
            });

            markerSource.addFeature(feature);
        });
    });

// ==========================
// 7️⃣ 좌클릭 → 마커 생성 / 주소 표시
// ==========================
map.on('click', function(evt) {
    let clickedFeature = null;
    map.forEachFeatureAtPixel(evt.pixel, function(feature) {
        clickedFeature = feature;
    });

    if (clickedFeature) {
        const coord = clickedFeature.getGeometry().getCoordinates();
        const address = clickedFeature.get('address') || '주소 정보 없음';
        popup.innerHTML = `<b>상세 주소</b><br>${address}`;
        overlay.setPosition(coord);
        return;
    }

    const coordinate = evt.coordinate;
    const lonLat = ol.proj.toLonLat(coordinate);

    const marker = new ol.Feature({
        geometry: new ol.geom.Point(coordinate),
        address: ''
    });
    markerSource.addFeature(marker);

    getAddress(lonLat[0], lonLat[1], function(address) {
        marker.set('address', address);
        popup.innerHTML = `<b>상세 주소</b><br>${address}`;
        overlay.setPosition(coordinate);
    });
});

// ==========================
// 8️⃣ 우클릭 → 마커 삭제
// ==========================
map.getViewport().addEventListener('contextmenu', function(e) {
    e.preventDefault();
    const pixel = map.getEventPixel(e);
    map.forEachFeatureAtPixel(pixel, function(feature) {
        markerSource.removeFeature(feature);
        overlay.setPosition(undefined);
    });
});

// ==========================
// 9️⃣ 길찾기 (❌ 그대로 유지)
// ==========================
document.getElementById('routeBtn').addEventListener('click', () => {
    const startVal = document.getElementById('start').value;
    const endVal = document.getElementById('end').value;

    if (!startVal || !endVal) return alert('출발지와 도착지를 입력하세요');

    routeSource.clear();

    alert('여기서 Directions API 호출 후 폴리라인 생성 가능');

    // ==========================
// 🔟 DB에 저장된 마커 불러오기 (강남역)
// ==========================
    fetch('/db/test')
        .then(res => res.json())
        .then(data => {
            console.log('DB 마커:', data);

            data.forEach(row => {
                if (!row.lon || !row.lat) return;

                const feature = new ol.Feature({
                    geometry: new ol.geom.Point(
                        ol.proj.fromLonLat([row.lon, row.lat])
                    ),
                    address: row.address
                });

                markerSource.addFeature(feature);
            });
        })
        .catch(err => console.error('DB 마커 로딩 실패', err));

});
