module.exports = {
    apps : [
        {
            name   : "degraded service",
            script : "./degraded.service/init.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "125M"
        },
        {
            name   : "scp socket",
            script : "./scp-socket/socket.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "512M"
        },
        {
            name   : "web",
            script : "./scp-web/fydne.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "1G"
        },
        {
            name   : "scpsl mirror (slscpru)",
            script : "./scpsl-mirror/slscpru/init.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "128M"
        },
        {
            name   : "web clans socket",
            script : "./web-clans-socket/init.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "128M"
        },
        {
            name   : "web connect",
            script : "./web-connect/connect.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "256M"
        },
        {
            name   : "web proxy",
            script : "./web-proxy/proxy.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            instances : 1,
            max_memory_restart: "512M"
        },
        {
            name   : "web socket",
            script : "./web-socket/init.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "512M"
        },
        {
            name   : "loli api",
            script : "./loli-api/init.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "128M"
        },
        {
            name   : "cdn",
            script : "./cdn/cdn.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "128M"
        },

        // bots
        {
            name   : "manager",
            script : "./bots/manager/fydne.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "2G",
        },
        {
            name   : "SCPLogs / adm",
            script : "./bots/SCPLogs/adm/dist/main.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "128M"
        },
        {
            name   : "SCPLogs / mrp",
            script : "./bots/SCPLogs/mrp/dist/main.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "512M"
        },
        {
            name   : "SCPLogs / nr",
            script : "./bots/SCPLogs/nr/dist/main.js",
            out_file: "/dev/null",
            error_file: "/dev/null",
            exec_mode : "cluster",
            max_memory_restart: "256M"
        }
    ]
}
