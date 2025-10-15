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

let locCountsElements = [];
let serversCached = [];

let pointerCached = {lng: 0, lat: 0};
let serverSelection = {
    active: false,
    pos: {long: 0, lat: 0}
};

const rangerMarker = new mapboxgl.Marker((() => {
    const el = document.createElement('div');
    el.className = 'rangerMarker';
    return el;
})());
const rangerServerMarker = new mapboxgl.Marker((() => {
    const el = document.createElement('div');
    el.className = 'rangerServerMarker';
    return el;
})());

map.on('load', () => {
    console.log('map loaded');

    try { LoadMap(); } catch { }
    
    {
        const els = document.getElementsByClassName('mapboxgl-ctrl-attrib');
        for (let i = 0; i < els.length; i++) els[i].outerHTML = '';
    }
    {
        const els = document.getElementsByClassName('mapboxgl-ctrl-logo');
        for (let i = 0; i < els.length; i++) els[i].outerHTML = '';
    }

    map.addControl(new mapboxgl.FullscreenControl());

    try { map.setConfigProperty('basemap', 'lightPreset', 'dusk'); } catch { }

    rangerMarker.setLngLat([0, 0]).addTo(map);
    rangerServerMarker.setLngLat([0, 0]).addTo(map);
});

map.on('dblclick', async(e) => {
    e.preventDefault();

    e.lngLat.lng = e.lngLat.lng.toFixed(3);
    e.lngLat.lat = e.lngLat.lat.toFixed(3);

    if (serverSelection.active) {
        serverSelection.pos.long = e.lngLat.lng;
        serverSelection.pos.lat = e.lngLat.lat;
        rangerServerMarker.setLngLat(e.lngLat);
        document.querySelector('#rangeArea #rangeServer cords').innerHTML = serverSelection.pos.lat + ', ' + serverSelection.pos.long;
    } else {
        pointerCached = e.lngLat;
        rangerMarker.setLngLat(e.lngLat);
        document.querySelector('#rangeArea #rangeCords').innerHTML = pointerCached.lat + ', ' + pointerCached.lng;
    }

    let servers = [...serversCached];
    servers.push({
        location: serverSelection.pos,
        info: 'Тестовый сервер'
    });

    const range = document.getElementById('rangeBlock');
    range.innerHTML = '';

    const countyCoord = await getCountryByLoc(pointerCached.lat, pointerCached.lng);

    const servers_someCountry = [];
    const servers_diffCountry = [];

    for (let i = 0; i < servers.length; i++) {
        const server = servers[i];
        const country = await getCountryByLoc(server.location.lat, server.location.long);
        server.country = country;
        if (country == countyCoord) {
            servers_someCountry.push(server);
        } else {
            servers_diffCountry.push(server);
        }
    }

    const servers_filtered = [];
    servers_filtered.push(...servers_someCountry.sort((a, b) => calcCrow(pointerCached.lat, pointerCached.lng, a.location.lat, a.location.long) - calcCrow(pointerCached.lat, pointerCached.lng, b.location.lat, b.location.long)));
    servers_filtered.push(...servers_diffCountry.sort((a, b) => calcCrow(pointerCached.lat, pointerCached.lng, a.location.lat, a.location.long) - calcCrow(pointerCached.lat, pointerCached.lng, b.location.lat, b.location.long)));
    
    servers_filtered.forEach(server => {
        const pl = document.createElement('a');
        pl.innerHTML = server.info + '<br>Дистанция: ' + calcCrow(pointerCached.lat, pointerCached.lng, server.location.lat, server.location.long).toFixed(3) + ' | ' + server.country;
        pl.target = '_blank';
        pl.href = server.serverId ? ('https://scplist.kr/servers/' + server.serverId) : '';
        range.appendChild(pl);
    });
});

document.querySelector('#rangeArea #rangeServer button').addEventListener('click', (ev) => {
    serverSelection.active = !serverSelection.active;

    if (serverSelection.active) {
        ev.target.style.backgroundColor = 'orange';
        ev.target.innerHTML = 'Сохранить';
    } else {
        ev.target.style = '';
        ev.target.innerHTML = 'Изменить';
    }
});

async function LoadMap() {
    /*
    const resp = await fetch('https://api.scplist.kr/api/servers', {
        method: 'post',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
            "search": "",
            "countryFilter": [],
            "hideEmptyServer": false,
            "hideFullServer": false,
            "sort": "PLAYERS_DESC"
        })
    });
    */
    const resp = await fetch('https://loliscp.ru/servers_map/get');
    const servers = await resp.json();
    console.log(servers);

    serversCached = servers;

    try {
        for (let _i = 0; _i < locCountsElements.length; _i++) {
            locCountsElements[_i].remove();
        }
        locCountsElements = [];
    } catch { }

    const postdata = [];
    servers.forEach(server => {
        const server_loc = server.location.lat + ',' + server.location.long;
        if (!postdata.some(x => x.loc == server_loc)) {
            postdata.push({ loc: server_loc, count: 1, servers: [ { name: server.info, id: server.serverId } ] });
        } else {
            const found = postdata.find(x => x.loc == server_loc);
            found.count += 1;
            found.servers.push({ name: server.info, id: server.serverId });
        }
    });

    for (let i = 0; i < postdata.length; i++) {
        const _d = postdata[i]
        const loc = _d.loc.split(',');
        const el = document.createElement('div');
        el.className = 'marker';
        el.innerHTML = `<span>${_d.count}</span>`;
        el.onclick = () => {
            const cursor = getPosition();
            const servers = document.getElementById('servers');

            servers.innerHTML = '';
            servers.style.display = 'flex';
            servers.style.top = cursor.y + 'px';
            servers.style.left = cursor.x + 'px';
            
            _d.servers.forEach(server => {
                const pl = document.createElement('a');
                pl.innerHTML = server.name;
                pl.target = '_blank';
                pl.href = 'https://scplist.kr/servers/' + server.id;
                servers.appendChild(pl);
            });

            if (window.innerHeight - cursor.y < servers.offsetHeight) {
                servers.style.top = window.innerHeight - servers.offsetHeight + 'px';
            }
        };
        
        try {
            const _mark = new mapboxgl.Marker(el);
            _mark
            .setLngLat([parseFloat(loc[1]), parseFloat(loc[0])])
            .addTo(map);
            locCountsElements.push(_mark);
        } catch (err) {
            console.error(err);
        }
    }

    function getPosition(e){
        var x = y = 0;
        if (!e) {
            var e = window.event;
        }
        x = e.clientX;
        y = e.clientY;
        return {x: x, y: y};
    }
}

document.addEventListener('click', (ev) => {
    if (ev.target.className == 'marker' || ev.target.id == 'servers' || ev.target.offsetParent?.id == 'servers') {
        return;
    }

    if (!ev.target.className && !ev.target.id && !ev.target.offsetParent?.id) {
        return;
    }

    const servers = document.getElementById('servers');
    servers.style.display = 'none';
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

async function getCountryByLoc(lat, lng) {
    if (lat == 0 && lng == 0) {
        return '-';
    }
    
    const localSearch = 'country:' + lat + ',' + lng;
    const localItem = localStorage.getItem(localSearch);

    if (localItem) {
        return localItem;
    }

    const res = await fetch(`https://api.mapbox.com/search/geocode/v6/reverse?longitude=${lng}&latitude=${lat}&access_token=${mapboxgl.accessToken}&worldview=ru&language=ru&types=country`);
    const json = await res.json();

    if (!json.features) {
        return 'RU';
    }

    if (json.features.length == 0) {
        return 'RU';
    }

    try {
        const country = json.features[0].properties.context.country.name;
        localStorage.setItem(localSearch, country);
        return country;
    } catch {
        return 'RU';
    }
}