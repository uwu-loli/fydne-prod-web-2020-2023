const clanSocket = io('https://socket.loliscp.ru', {
    auth: {
        cookie: document.cookie
    },
    path: '/clans-wars/',
});