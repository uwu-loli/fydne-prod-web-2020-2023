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
                el.onclick = () => socket.emit('web.getips');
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
socket.on('web.getips', async(data) => {
    try {
        for (let _i = 0; _i < locCountsElements.length; _i++) {
            locCountsElements[_i].remove();
        }
        locCountsElements = [];
    } catch { }
    
    const postdata = [];
    data.forEach(locdata => {
        if (!postdata.some(x => CheckDistance(x.loc, locdata.loc))) {
            postdata.push({ loc: locdata.loc, count: 1, players: [ { userid: locdata.userid, nick: locdata.nick } ] });
        } else {
            const found = postdata.find(x => CheckDistance(x.loc, locdata.loc));
            found.count += 1;
            found.players.push({ userid: locdata.userid, nick: locdata.nick });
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
            const players = document.getElementById('players');

            players.innerHTML = '';
            players.style.display = 'flex';
            players.style.top = cursor.y + 'px';
            players.style.left = cursor.x + 'px';
            
            _d.players.forEach(player => {
                const pl = document.createElement('a');
                pl.innerHTML = player.nick;
                pl.target = '_blank';
                if (player.userid.endsWith('@steam')) {
                    pl.href = 'https://steamcommunity.com/profiles/' + player.userid.replace('@steam', '');
                }
                players.appendChild(pl);
            });
        };
        
        const _mark = new mapboxgl.Marker(el);
        _mark
        .setLngLat([parseFloat(loc[1]), parseFloat(loc[0])])
        .addTo(map);
        locCountsElements.push(_mark);
    }

    function CheckDistance(loc1, loc2){
        if(loc1 == loc2) return true;
        const _la1 = loc1.split(',');
        const _la2 = loc2.split(',');
        return calcCrow(parseFloat(_la1[0]), parseFloat(_la1[1]), parseFloat(_la2[0]), parseFloat(_la2[1])) < 50;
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
});
socket.on('connect', () => socket.emit('web.getips'));
if(socket.connected) socket.emit('web.getips');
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
