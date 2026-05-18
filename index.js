(function () {
    var PI2 = Math.PI * 2;

    // Shared color palettes per service panel
    var palettes = [
        { nebula: [2, 68, 94], accent: [212, 175, 55] },
        { nebula: [3, 80, 110], accent: [212, 175, 55] },
        { nebula: [1, 50, 75], accent: [200, 160, 40] },
        { nebula: [2, 60, 90], accent: [220, 185, 60] },
        { nebula: [4, 72, 98], accent: [212, 175, 55] },
        { nebula: [2, 55, 80], accent: [230, 190, 50] }
    ];

    function GalaxyMini(canvas, paletteIdx) {
        var W = canvas.offsetWidth || canvas.parentElement.offsetWidth || 280;
        var H = canvas.offsetHeight || canvas.parentElement.offsetHeight || 280;
        canvas.width = W; canvas.height = H;
        var ctx = canvas.getContext('2d');
        var pal = palettes[paletteIdx % palettes.length];
        var frame = 0;

        // Galaxy center sits in right area for left panels, left area for right panels
        var gcx = W * 0.62, gcy = H * 0.5;
        var gradius = Math.min(W, H) * 0.42;
        var rotSpeed = 0.00015 + Math.random() * 0.00008;

        // Arm particles
        var armCount = 3, ppa = 90;
        var particles = [];
        for (var a = 0; a < armCount; a++) {
            var aOff = (PI2 / armCount) * a;
            for (var p = 0; p < ppa; p++) {
                var t = p / ppa;
                var spread = (Math.random() - 0.5) * 0.3;
                var baseAngle = aOff + t * Math.PI * 2.6 + spread;
                var dist = 10 + t * gradius + (Math.random() - 0.5) * 18;
                var isGold = Math.random() < 0.13;
                particles.push({
                    angle: baseAngle,
                    dist: dist,
                    brightness: 0.2 + t * 0.65 + Math.random() * 0.2,
                    r: Math.random() < 0.08 ? 1.3 : Math.random() < 0.3 ? 0.85 : 0.45,
                    isGold: isGold,
                    twinkleSpeed: 0.01 + Math.random() * 0.022,
                    twinkleOff: Math.random() * PI2,
                    rotSpeed: rotSpeed * (0.6 + Math.random() * 0.8)
                });
            }
        }

        // BG stars
        var bgStars = [];
        for (var i = 0; i < 80; i++) {
            bgStars.push({
                x: Math.random() * W, y: Math.random() * H,
                r: Math.random() < 0.7 ? 0.3 : 0.65,
                alpha: 0.15 + Math.random() * 0.55,
                twinkleSpeed: 0.006 + Math.random() * 0.016,
                twinkleOff: Math.random() * PI2,
                isGold: Math.random() < 0.09
            });
        }

        // Nebulae
        var nebulae = [];
        for (var n = 0; n < 2; n++) {
            nebulae.push({
                x: W * (0.3 + Math.random() * 0.5),
                y: H * (0.2 + Math.random() * 0.6),
                rx: 60 + Math.random() * 80, ry: 40 + Math.random() * 55,
                c: n === 0 ? pal.nebula : pal.accent,
                alpha: 0.04 + Math.random() * 0.05,
                dx: (Math.random() - 0.5) * 0.05, dy: (Math.random() - 0.5) * 0.04
            });
        }

        // Shooting stars
        var shooters = [];
        function spawnShooter() {
            shooters.push({
                x: Math.random() * W * 0.5, y: Math.random() * H * 0.5,
                vx: 2.5 + Math.random() * 2.5, vy: 0.8 + Math.random() * 1.2,
                len: 40 + Math.random() * 50, alpha: 0.85, fade: 0.018
            });
        }

        var raf;
        function tick() {
            ctx.clearRect(0, 0, W, H);

            // nebulae
            nebulae.forEach(function (nb) {
                nb.x += nb.dx; nb.y += nb.dy;
                if (nb.x < -nb.rx) nb.x = W + nb.rx;
                if (nb.x > W + nb.rx) nb.x = -nb.rx;
                var maxR = Math.max(nb.rx, nb.ry);
                var grd = ctx.createRadialGradient(nb.x, nb.y, 0, nb.x, nb.y, maxR);
                grd.addColorStop(0, 'rgba(' + nb.c[0] + ',' + nb.c[1] + ',' + nb.c[2] + ',' + (nb.alpha * 2) + ')');
                grd.addColorStop(0.55, 'rgba(' + nb.c[0] + ',' + nb.c[1] + ',' + nb.c[2] + ',' + nb.alpha + ')');
                grd.addColorStop(1, 'rgba(' + nb.c[0] + ',' + nb.c[1] + ',' + nb.c[2] + ',0)');
                ctx.save();
                ctx.scale(nb.rx / maxR, nb.ry / maxR);
                ctx.fillStyle = grd;
                ctx.beginPath();
                ctx.arc(nb.x * maxR / nb.rx, nb.y * maxR / nb.ry, maxR, 0, PI2);
                ctx.fill();
                ctx.restore();
            });

            // bg stars
            bgStars.forEach(function (s) {
                var a = s.alpha * (0.5 + 0.5 * Math.sin(frame * s.twinkleSpeed + s.twinkleOff));
                ctx.globalAlpha = a;
                ctx.fillStyle = s.isGold ? '#d4af37' : '#ffffff';
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, PI2);
                ctx.fill();
            });
            ctx.globalAlpha = 1;

            // galaxy core glow
            var cg = ctx.createRadialGradient(gcx, gcy, 0, gcx, gcy, gradius * 0.3);
            cg.addColorStop(0, 'rgba(' + pal.nebula[0] + ',' + pal.nebula[1] + ',' + pal.nebula[2] + ',0.28)');
            cg.addColorStop(1, 'rgba(' + pal.nebula[0] + ',' + pal.nebula[1] + ',' + pal.nebula[2] + ',0)');
            ctx.fillStyle = cg;
            ctx.beginPath();
            ctx.arc(gcx, gcy, gradius * 0.3, 0, PI2);
            ctx.fill();

            // arm particles
            particles.forEach(function (p) {
                p.angle += p.rotSpeed;
                var px = gcx + Math.cos(p.angle) * p.dist;
                var py = gcy + Math.sin(p.angle) * p.dist * 0.4;
                var tw = Math.sin(frame * p.twinkleSpeed + p.twinkleOff);
                var a = Math.min(p.brightness * (0.5 + 0.5 * tw), 1);
                ctx.globalAlpha = a;
                ctx.fillStyle = p.isGold ? '#d4af37' : '#9dcde8';
                ctx.beginPath();
                ctx.arc(px, py, p.r, 0, PI2);
                ctx.fill();
            });
            ctx.globalAlpha = 1;

            // shooters
            shooters = shooters.filter(function (s) {
                var angle = Math.atan2(s.vy, s.vx);
                var grd = ctx.createLinearGradient(s.x - Math.cos(angle) * s.len, s.y - Math.sin(angle) * s.len, s.x, s.y);
                grd.addColorStop(0, 'rgba(255,255,255,0)');
                grd.addColorStop(1, 'rgba(255,255,255,' + s.alpha + ')');
                ctx.strokeStyle = grd; ctx.lineWidth = 1.1;
                ctx.beginPath();
                ctx.moveTo(s.x - Math.cos(angle) * s.len, s.y - Math.sin(angle) * s.len);
                ctx.lineTo(s.x, s.y);
                ctx.stroke();
                s.x += s.vx; s.y += s.vy; s.alpha -= s.fade;
                return s.alpha > 0 && s.x < W + 30;
            });

            frame++;
            if (frame % 130 === 0 && Math.random() < 0.5) spawnShooter();
            raf = requestAnimationFrame(tick);
        }
        tick();
    }

    function GalaxyHero(canvasId, opts) {
        var canvas = document.getElementById(canvasId);
        if (!canvas) return;
        var parent = canvas.parentElement;
        var W = parent.offsetWidth || 680, H = parent.offsetHeight || 500;
        canvas.width = W; canvas.height = H;
        var ctx = canvas.getContext('2d');
        var frame = 0;
        var gcx = W * 0.78, gcy = H * 0.48;
        var gradius = opts.r || 200;
        var armCount = 3, ppa = opts.ppa || 170;
        var particles = [];
        for (var a = 0; a < armCount; a++) {
            var aOff = (PI2 / armCount) * a;
            for (var p = 0; p < ppa; p++) {
                var t = p / ppa;
                var spread = (Math.random() - 0.5) * 0.32;
                var baseAngle = aOff + t * Math.PI * 2.8 + spread;
                var dist = 15 + t * gradius + (Math.random() - 0.5) * 20;
                particles.push({
                    angle: baseAngle, dist: dist,
                    brightness: Math.min(0.15 + t * 0.65 + Math.random() * 0.2, 1),
                    r: Math.random() < 0.08 ? 1.4 : Math.random() < 0.3 ? 0.9 : 0.5,
                    isGold: Math.random() < 0.12,
                    twinkleSpeed: 0.008 + Math.random() * 0.02, twinkleOff: Math.random() * PI2,
                    rotSpeed: 0.00016 * (0.7 + Math.random() * 0.6)
                });
            }
        }
        var bgStars = [];
        for (var i = 0; i < 200; i++) { bgStars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() < 0.7 ? 0.35 : Math.random() < 0.9 ? 0.7 : 1.1, alpha: 0.2 + Math.random() * 0.6, ts: 0.005 + Math.random() * 0.015, to: Math.random() * PI2, isGold: Math.random() < 0.08 }); }
        var nebulae = [];
        for (var n = 0; n < 4; n++) { nebulae.push({ x: Math.random() * W, y: Math.random() * H, rx: 90 + Math.random() * 130, ry: 55 + Math.random() * 80, c: n % 2 === 0 ? [2, 68, 94] : [212, 175, 55], alpha: 0.03 + Math.random() * 0.05, dx: (Math.random() - 0.5) * 0.06, dy: (Math.random() - 0.5) * 0.04 }); }
        var shooters = [];
        function spawnS() { shooters.push({ x: Math.random() * W * 0.6, y: Math.random() * H * 0.5, vx: 3.5 + Math.random() * 3, vy: 1.2 + Math.random() * 1.5, len: 55 + Math.random() * 70, alpha: 1, fade: 0.013 }); }
        // planet
        var pl = { x: W * 0.62, y: H * 0.22, r: 44, rotAngle: 0, moonAngle: 0, moonSpeed: 0.012, moonDist: 95, moonR: 6 };

        function tick() {
            ctx.clearRect(0, 0, W, H);
            nebulae.forEach(function (nb) {
                nb.x += nb.dx; nb.y += nb.dy;
                if (nb.x < -nb.rx) nb.x = W + nb.rx; if (nb.x > W + nb.rx) nb.x = -nb.rx;
                var maxR = Math.max(nb.rx, nb.ry);
                var grd = ctx.createRadialGradient(nb.x, nb.y, 0, nb.x, nb.y, maxR);
                grd.addColorStop(0, 'rgba(' + nb.c[0] + ',' + nb.c[1] + ',' + nb.c[2] + ',' + (nb.alpha * 2) + ')');
                grd.addColorStop(0.5, 'rgba(' + nb.c[0] + ',' + nb.c[1] + ',' + nb.c[2] + ',' + nb.alpha + ')');
                grd.addColorStop(1, 'rgba(' + nb.c[0] + ',' + nb.c[1] + ',' + nb.c[2] + ',0)');
                ctx.save(); ctx.scale(nb.rx / maxR, nb.ry / maxR); ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(nb.x * maxR / nb.rx, nb.y * maxR / nb.ry, maxR, 0, PI2); ctx.fill(); ctx.restore();
            });
            bgStars.forEach(function (s) { var a = s.alpha * (0.5 + 0.5 * Math.sin(frame * s.ts + s.to)); ctx.globalAlpha = a; ctx.fillStyle = s.isGold ? '#d4af37' : '#ffffff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, PI2); ctx.fill(); if (s.r > 0.9) { ctx.globalAlpha = a * 0.2; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 2.8, 0, PI2); ctx.fill(); } }); ctx.globalAlpha = 1;
            var cg = ctx.createRadialGradient(gcx, gcy, 0, gcx, gcy, gradius * 0.32); cg.addColorStop(0, 'rgba(2,68,94,0.24)'); cg.addColorStop(1, 'rgba(2,68,94,0)'); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(gcx, gcy, gradius * 0.32, 0, PI2); ctx.fill();
            particles.forEach(function (p) { p.angle += p.rotSpeed; var px = gcx + Math.cos(p.angle) * p.dist; var py = gcy + Math.sin(p.angle) * p.dist * 0.42; var tw = Math.sin(frame * p.twinkleSpeed + p.twinkleOff); var a = Math.min(p.brightness * (0.55 + 0.45 * tw), 1); ctx.globalAlpha = a; ctx.fillStyle = p.isGold ? '#d4af37' : '#aad4e8'; ctx.beginPath(); ctx.arc(px, py, p.r, 0, PI2); ctx.fill(); if (p.r > 1.0) { ctx.globalAlpha = a * 0.15; ctx.beginPath(); ctx.arc(px, py, p.r * 3, 0, PI2); ctx.fill(); } }); ctx.globalAlpha = 1;
            // planet
            pl.rotAngle += 0.004; pl.moonAngle += pl.moonSpeed;
            var px = pl.x, py = pl.y, pr = pl.r;
            ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.28); ctx.beginPath(); ctx.ellipse(0, 0, pr * 2.1, pr * 2.1, 0, Math.PI, PI2); ctx.strokeStyle = 'rgba(212,175,55,0.18)'; ctx.lineWidth = 8; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.65, pr * 1.65, 0, Math.PI, PI2); ctx.strokeStyle = 'rgba(212,175,55,0.10)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
            var bg = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.05, px, py, pr); bg.addColorStop(0, '#0a6e9a'); bg.addColorStop(0.45, '#02445e'); bg.addColorStop(1, '#010c14'); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(px, py, pr, 0, PI2); ctx.fill();
            ctx.save(); ctx.beginPath(); ctx.arc(px, py, pr, 0, PI2); ctx.clip(); for (var b = 0; b < 5; b++) { var by = py - pr + (b / 4) * pr * 2; var bw = Math.sqrt(Math.max(0, pr * pr - (by - py) * (by - py))); ctx.fillStyle = 'rgba(212,175,55,' + (0.06 + Math.sin(pl.rotAngle + b * 1.2) * 0.03) + ')'; ctx.fillRect(px - bw, by, bw * 2, pr * 0.28); } var ag = ctx.createRadialGradient(px, py, pr * 0.6, px, py, pr); ag.addColorStop(0, 'rgba(2,68,94,0)'); ag.addColorStop(1, 'rgba(10,110,154,0.35)'); ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(px, py, pr, 0, PI2); ctx.fill(); ctx.restore();
            ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.28); ctx.beginPath(); ctx.ellipse(0, 0, pr * 2.1, pr * 2.1, 0, 0, Math.PI); ctx.strokeStyle = 'rgba(212,175,55,0.35)'; ctx.lineWidth = 8; ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.65, pr * 1.65, 0, 0, Math.PI); ctx.strokeStyle = 'rgba(212,175,55,0.18)'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
            var gg = ctx.createRadialGradient(px, py, pr, px, py, pr * 1.9); gg.addColorStop(0, 'rgba(2,68,94,0.25)'); gg.addColorStop(1, 'rgba(2,68,94,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(px, py, pr * 1.9, 0, PI2); ctx.fill();
            var mx = px + Math.cos(pl.moonAngle) * pl.moonDist; var my = py + Math.sin(pl.moonAngle) * pl.moonDist * 0.38; var mg = ctx.createRadialGradient(mx - 1, my - 1, 0.5, mx, my, pl.moonR); mg.addColorStop(0, '#c8e8f5'); mg.addColorStop(1, '#557080'); ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, pl.moonR, 0, PI2); ctx.fill();
            ctx.globalAlpha = 0.18; ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1; ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.38); ctx.beginPath(); ctx.arc(0, 0, pl.moonDist, 0, PI2); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
            shooters = shooters.filter(function (s) { var angle = Math.atan2(s.vy, s.vx); var grd = ctx.createLinearGradient(s.x - Math.cos(angle) * s.len, s.y - Math.sin(angle) * s.len, s.x, s.y); grd.addColorStop(0, 'rgba(255,255,255,0)'); grd.addColorStop(1, 'rgba(255,255,255,' + s.alpha + ')'); ctx.strokeStyle = grd; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(s.x - Math.cos(angle) * s.len, s.y - Math.sin(angle) * s.len); ctx.lineTo(s.x, s.y); ctx.stroke(); s.x += s.vx; s.y += s.vy; s.alpha -= s.fade; return s.alpha > 0 && s.x < W + 40; });
            frame++;
            if (frame % 110 === 0 && Math.random() < 0.6) spawnS();
            requestAnimationFrame(tick);
        }
        tick();
    }

    setTimeout(function () {
        GalaxyHero('hero-canvas', { r: 200, ppa: 170 });
        // CTA mini galaxy
        var ctaC = document.getElementById('cta-canvas');
        if (ctaC) {
            var W2 = ctaC.parentElement.offsetWidth || 680;
            var H2 = ctaC.parentElement.offsetHeight || 160;
            ctaC.width = W2; ctaC.height = H2;
            GalaxyMini(ctaC, 0);
        }
        // Service panel mini galaxies
        var svcCanvases = document.querySelectorAll('.svc-canvas');
        svcCanvases.forEach(function (c, idx) {
            GalaxyMini(c, idx);
        });
    }, 100);
})();
