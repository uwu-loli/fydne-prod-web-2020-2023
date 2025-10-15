const searchElement = document.querySelector('.search');
const connectingElement = document.querySelector('.connecting');

const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/fydne/cl5kczg0e000f14jsb05f14qe',
    /*
    pitch: 62,
    bearing: -20,
    style: 'mapbox://styles/mapbox/standard',
    hash: true,
    */
    center: [37.624, 55.716],
    zoom: 4
});

map.on('load', () => {
    {
        const els = document.getElementsByClassName('mapboxgl-ctrl-attrib');
        for (let i = 0; i < els.length; i++) els[i].outerHTML = '';
    }
    {
        const els = document.getElementsByClassName('mapboxgl-ctrl-logo');
        for (let i = 0; i < els.length; i++) els[i].outerHTML = '';
    }
    map.addControl(new mapboxgl.FullscreenControl());
    {
        const els = document.getElementsByClassName('mapboxgl-ctrl-top-right');
        if(els.length > 0){
            const els2 = els[0].getElementsByClassName('mapboxgl-ctrl-group');
            if(els2.length > 0){
                const el = document.createElement('button');
                els2[0].appendChild(el);
                const el2 = document.createElement('span');
                el2.className = 'fa-solid fa-sync';
                el.appendChild(el2);
                el.onclick = () => {
                    searchElement.style.display = ''
                    connectingElement.style.display = 'none';
                };
            }
        }
    }
    map.setConfigProperty('basemap', 'lightPreset', 'dusk');
});

document.addEventListener('click', (ev) => {
    if (ev.target.className == 'marker' || ev.target.id == 'players' || ev.target.offsetParent?.id == 'players') {
        return;
    }

    if (!ev.target.className && !ev.target.id && !ev.target.offsetParent?.id) {
        return;
    }

    const players = document.getElementById('players');
    players.style.display = 'none';
});

let locCountsElements = [];
socket.on('web.get_latest_locations', async(data) => {
    try {
        for (let _i = 0; _i < locCountsElements.length; _i++) {
            locCountsElements[_i].remove();
        }
        locCountsElements = [];
    } catch { }

    const postData = [];
    data.forEach(locData => {
        const addData = {
            userid: locData.player,
            nick: locData.nickname,
            date: new Date(locData.date)
        };
        if (!postData.some(x => CheckDistance(x.location, locData.location))) {
            postData.push({ location: locData.location, count: 1, players: [ addData ] });
        } else {
            const found = postData.find(x => CheckDistance(x.location, locData.location));
            if (!found.players.some(x => x.userid === addData.userid)) {
                found.count += 1;
                found.players.push(addData);
            }
        }
    });

    const cityList = document.querySelector('.city .list');
    cityList.innerHTML = '';

    cityList.innerHTML += `<div>Всего - ${postData.reduce((accumulator, current) => accumulator + (isNaN(current.count) ? 0 : current.count), 0)} игроков</div>`;

    for (let data of postData.sort((a, b) => b.count - a.count)) {
        const loc = data.location.split(',');
        const el = document.createElement('div');
        el.className = 'marker';
        el.innerHTML = `<span>${data.count}</span>`;
        el.onclick = () => {
            const cursor = getPosition();
            const players = document.getElementById('players');

            players.innerHTML = '';
            players.style.display = 'flex';
            players.style.top = cursor.y + 'px';
            players.style.left = cursor.x + 'px';

            data.players.sort((a, b) => a.date - b.date).forEach(player => {
                const pl = document.createElement('a');
                pl.innerHTML = player.nick + '<br>' + player.date.toLocaleString("ru", {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    timezone: 'UTC',
                    hour: 'numeric',
                    minute: 'numeric',
                    second: 'numeric'
                });
                pl.target = '_blank';
                pl.href = 'https://steamcommunity.com/profiles/' + player.userid;
                players.appendChild(pl);
            });
        };

        cityList.innerHTML += `<div>${await getCityByLoc(loc[0], loc[1])} - ${data.count} игроков</div>`;

        const _mark = new mapboxgl.Marker(el);
        _mark
            .setLngLat([parseFloat(loc[1]), parseFloat(loc[0])])
            .addTo(map);
        locCountsElements.push(_mark);
    }
    
    try {
        searchElement.style.display = 'none'
        connectingElement.style.display = 'none';
    } catch { }

    function CheckDistance(loc1, loc2){
        if(loc1 == loc2) return true;
        const _la1 = loc1.split(',');
        const _la2 = loc2.split(',');
        return calcCrow(parseFloat(_la1[0]), parseFloat(_la1[1]), parseFloat(_la2[0]), parseFloat(_la2[1])) < 10;
    }

    function getPosition(e = null){
        var x = y = 0;
        if (!e) {
            e = window.event;
        }
        x = e.clientX;
        y = e.clientY;
        return {x: x, y: y};
    }
});

document.querySelector('.search button').addEventListener('click', () => {
    try {
        searchElement.style.display = 'none'
        connectingElement.style.display = '';
    } catch { }

    const dateStartElement = searchElement.querySelector('input[type="date"]#start');
    const dateEndElement = searchElement.querySelector('input[type="date"]#end');
    const serverElement = searchElement.querySelector('input[type="number"]');

    let server = parseInt(serverElement.value);
    if (isNaN(server) || server < 1) server = null;

    socket.emit('web.get_latest_locations', server, dateStartElement?.value, dateEndElement?.value);
});

function calcCrow(lat1, lon1, lat2, lon2)
{
    var R = 6371; // km
    var dLat = toRad(lat2-lat1);
    var dLon = toRad(lon2-lon1);
    var lat1 = toRad(lat1);
    var lat2 = toRad(lat2);

    var a = Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.sin(dLon/2) * Math.sin(dLon/2) * Math.cos(lat1) * Math.cos(lat2);
    var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    var d = R * c;
    return d;
}

// Converts numeric degrees to radians
function toRad(Value)
{
    return Value * Math.PI / 180;
}

async function getCityByLoc(lat, lng) {
    if (lat == 0 && lng == 0) {
        return '-';
    }

    const localSearch = 'city:' + lat + ',' + lng;
    const localItem = localStorage.getItem(localSearch);

    if (localItem) {
        return localItem;
    }

    const res = await fetch(`https://api.mapbox.com/search/geocode/v6/reverse?longitude=${lng}&latitude=${lat}&access_token=${mapboxgl.accessToken}&worldview=ru&language=ru&types=place`);
    const json = await res.json();

    if (!json.features) {
        return '???';
    }

    if (json.features.length === 0) {
        return '???';
    }

    try {
        const country = json.features[0].properties.full_address;

        if (!country) {
            return '???';
        }

        localStorage.setItem(localSearch, country);
        return country;
    } catch {
        return '???';
    }
}