/**
 * PEÇA 3D FLUTUANTE — TORNEARIA FRESADORA UNIVERSO (v2.0 — Otimizada Mobile & Desktop)
 * WebGL leve e universal (WebGL1/WebGL2, iOS Safari & Android Chrome):
 * - CubeTexture procedural RGB8 (sem dependência de extensões HDR/HalfFloat)
 * - Geometria adaptativa (LOD) conforme dispositivo
 * - Inicialização sob demanda por proximidade (IntersectionObserver)
 * - Fallback automático de CDN e fallback visual caso WebGL esteja indisponível
 */
(function () {
    const FALLBACK_IMG = 'catalogo/projetos_personalizados/projeto-3d-01.webp';
    const BACKUP_CDN = 'https://unpkg.com/three@0.147.0/build/three.min.js';

    function renderFallbackImage(container) {
        if (container.querySelector('.floating-part-fallback')) return;
        const img = document.createElement('img');
        img.src = FALLBACK_IMG;
        img.alt = 'Peça usinada sob medida Tornearia Universo';
        img.className = 'floating-part-fallback';
        img.style.cssText = 'max-width:78%;max-height:78%;object-fit:contain;border-radius:16px;filter:drop-shadow(0 24px 38px rgba(0,0,0,0.5));';
        container.insertBefore(img, container.firstChild);
    }

    function ensureThree(callback, onFail) {
        if (typeof window.THREE !== 'undefined') {
            callback();
            return;
        }
        // Aguarda brevemente caso o script defer do CDN principal ainda esteja terminando
        let waited = 0;
        const timer = setInterval(() => {
            waited += 150;
            if (typeof window.THREE !== 'undefined') {
                clearInterval(timer);
                callback();
            } else if (waited >= 1800) {
                clearInterval(timer);
                // Tenta CDN reserva
                const s = document.createElement('script');
                s.src = BACKUP_CDN;
                s.async = true;
                s.onload = () => (typeof window.THREE !== 'undefined' ? callback() : onFail());
                s.onerror = onFail;
                document.head.appendChild(s);
            }
        }, 150);
    }

    // Cria um CubeTexture procedural leve (128x128 RGB8) — funciona em 100% dos celulares
    function createStudioCubeEnvMap(THREE) {
        function makeFace(drawFn) {
            const c = document.createElement('canvas');
            c.width = 128;
            c.height = 128;
            const ctx = c.getContext('2d');
            drawFn(ctx, 128);
            return c;
        }

        // +X (direita: recorte azul-prata)
        const px = makeFace((ctx, s) => {
            const g = ctx.createLinearGradient(0, 0, 0, s);
            g.addColorStop(0, '#c8dbff');
            g.addColorStop(0.45, '#5a78cc');
            g.addColorStop(1, '#10193d');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = 'rgba(255,255,255,0.65)';
            ctx.fillRect(24, 18, 80, 26);
        });

        // -X (esquerda: softbox branco forte)
        const nx = makeFace((ctx, s) => {
            const g = ctx.createLinearGradient(0, 0, 0, s);
            g.addColorStop(0, '#ffffff');
            g.addColorStop(0.55, '#9bb4e8');
            g.addColorStop(1, '#141e4a');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(14, 12, 100, 42);
        });

        // +Y (teto: luz principal estúdio)
        const py = makeFace((ctx, s) => {
            ctx.fillStyle = '#243578';
            ctx.fillRect(0, 0, s, s);
            const rg = ctx.createRadialGradient(54, 54, 6, 64, 64, 60);
            rg.addColorStop(0, '#ffffff');
            rg.addColorStop(0.55, '#dbeafe');
            rg.addColorStop(1, '#263880');
            ctx.fillStyle = rg;
            ctx.fillRect(0, 0, s, s);
        });

        // -Y (chão: preenchimento azul profundo)
        const ny = makeFace((ctx, s) => {
            ctx.fillStyle = '#182454';
            ctx.fillRect(0, 0, s, s);
        });

        // +Z (frente: faixa clara + reflexo suave)
        const pz = makeFace((ctx, s) => {
            const g = ctx.createLinearGradient(0, 0, 0, s);
            g.addColorStop(0, '#eef4ff');
            g.addColorStop(0.4, '#4c65b8');
            g.addColorStop(1, '#0f1738');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, s, s);
            ctx.fillStyle = 'rgba(255,255,255,0.8)';
            ctx.fillRect(20, 24, 88, 22);
        });

        // -Z (traseira: rim light dourado sutil da marca)
        const nz = makeFace((ctx, s) => {
            const g = ctx.createLinearGradient(0, 0, 0, s);
            g.addColorStop(0, '#ffe48a');
            g.addColorStop(0.4, '#364d9e');
            g.addColorStop(1, '#0d1433');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, s, s);
        });

        const cube = new THREE.CubeTexture([px, nx, py, ny, pz, nz]);
        cube.encoding = THREE.sRGBEncoding;
        cube.needsUpdate = true;
        return cube;
    }

    function createMachinedTexture(THREE) {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, size, size);
        for (let y = 0; y < size; y++) {
            const v = 114 + Math.floor(Math.sin(y * 1.9) * 14 + (Math.random() - 0.5) * 14);
            ctx.fillStyle = `rgb(${v},${v},${v})`;
            ctx.fillRect(0, y, size, 1);
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(3, 3);
        return tex;
    }

    function mountScene(container) {
        if (container.dataset.mounted3d === '1') return;
        container.dataset.mounted3d = '1';

        const THREE = window.THREE;
        const isMobile = window.innerWidth <= 768;

        // Nível de detalhe adaptativo (mobile 3x mais leve, mesma silhueta limpa)
        const CURVE_SEGS = isMobile ? 36 : 64;
        const BEVEL_SEGS = isMobile ? 2 : 3;
        const LATHE_SEGS = isMobile ? 48 : 72;
        const DRUM_SEGS_X = isMobile ? 28 : 42;
        const WINDOW_SEGS = isMobile ? 28 : 44;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                antialias: !isMobile || (window.devicePixelRatio || 1) < 2,
                alpha: true,
                powerPreference: isMobile ? 'default' : 'high-performance'
            });
        } catch (err) {
            renderFallbackImage(container);
            return;
        }

        const scene = new THREE.Scene();

        function getDims() {
            const rect = container.getBoundingClientRect();
            const w = Math.max(Math.round(rect.width) || container.clientWidth || (window.innerWidth - 36), 240);
            const h = Math.max(Math.round(rect.height) || container.clientHeight || (isMobile ? 300 : 480), 240);
            return { w, h };
        }

        const { w: initW, h: initH } = getDims();

        function getIdealCameraZ(w, h) {
            const aspect = w / Math.max(h, 1);
            if (aspect < 0.95) return 9.0;
            if (aspect < 1.15) return 8.2;
            return 7.5;
        }

        const camera = new THREE.PerspectiveCamera(34, initW / initH, 0.1, 100);
        camera.position.set(0, 0.35, getIdealCameraZ(initW, initH));
        camera.lookAt(0, 0, 0);

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        renderer.setSize(initW, initH, false);
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.16;
        renderer.setClearColor(0x000000, 0);

        renderer.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
        }, false);

        container.insertBefore(renderer.domElement, container.firstChild);

        // Iluminação universal + CubeTexture leve RGB8
        const studioEnvMap = createStudioCubeEnvMap(THREE);
        scene.environment = studioEnvMap;

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
        keyLight.position.set(5, 7, 6);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x8bb0ff, 1.15);
        rimLight.position.set(-6, 3, -5);
        scene.add(rimLight);

        const accentLight = new THREE.PointLight(0xffd24d, 0.85, 20);
        accentLight.position.set(4.5, -3.5, 3.5);
        scene.add(accentLight);

        const hemiLight = new THREE.HemisphereLight(0xe0ecff, 0x182356, 0.7);
        scene.add(hemiLight);

        const machinedTex = createMachinedTexture(THREE);

        const steelMaterial = new THREE.MeshStandardMaterial({
            color: 0xd0daea,
            metalness: 0.86,
            roughness: 0.27,
            roughnessMap: machinedTex,
            envMap: studioEnvMap,
            envMapIntensity: 1.45
        });

        const steelInnerMaterial = new THREE.MeshStandardMaterial({
            color: 0xaab8cf,
            metalness: 0.84,
            roughness: 0.35,
            roughnessMap: machinedTex,
            envMap: studioEnvMap,
            envMapIntensity: 1.2
        });

        const edgeLineMaterial = new THREE.LineBasicMaterial({
            color: 0xe8f1ff,
            transparent: true,
            opacity: 0.16
        });

        // Construção paramétrica da peça
        const partGroup = new THREE.Group();

        const R_FLANGE = 1.66;
        const R_BORE = 0.62;
        const R_HUB_OUT = 0.84;
        const R_PCD = 1.19;
        const R_BOLT = 0.082;
        const FLANGE_THICK = 0.10;
        const FLANGE_BEVEL = 0.028;
        const HALF_GAP = 0.56;
        const HUB_LEN = 0.72;

        // 1. Flanges com furo central e 6 furos de fixação
        const flangeShape = new THREE.Shape();
        flangeShape.absarc(0, 0, R_FLANGE, 0, Math.PI * 2, false);

        const centerHole = new THREE.Path();
        centerHole.absarc(0, 0, R_BORE, 0, Math.PI * 2, true);
        flangeShape.holes.push(centerHole);

        [-42, 0, 42, 138, 180, 222].forEach(deg => {
            const rad = (deg * Math.PI) / 180;
            const hPath = new THREE.Path();
            hPath.absarc(Math.cos(rad) * R_PCD, Math.sin(rad) * R_PCD, R_BOLT, 0, Math.PI * 2, true);
            flangeShape.holes.push(hPath);
        });

        const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
            depth: FLANGE_THICK,
            bevelEnabled: true,
            bevelThickness: FLANGE_BEVEL,
            bevelSize: FLANGE_BEVEL,
            bevelSegments: BEVEL_SEGS,
            curveSegments: CURVE_SEGS
        });
        flangeGeo.center();

        const flangeZ = HALF_GAP + (FLANGE_THICK + FLANGE_BEVEL * 2) / 2;
        const leftFlange = new THREE.Mesh(flangeGeo, steelMaterial);
        leftFlange.position.z = -flangeZ;
        partGroup.add(leftFlange);

        const rightFlange = new THREE.Mesh(flangeGeo, steelMaterial);
        rightFlange.position.z = +flangeZ;
        partGroup.add(rightFlange);

        if (!isMobile) {
            const flangeEdges = new THREE.EdgesGeometry(flangeGeo, 32);
            const lLines = new THREE.LineSegments(flangeEdges, edgeLineMaterial);
            lLines.position.copy(leftFlange.position);
            partGroup.add(lLines);
            const rLines = new THREE.LineSegments(flangeEdges, edgeLineMaterial);
            rLines.position.copy(rightFlange.position);
            partGroup.add(rLines);
        }

        // 2. Cubos Coaxiais com face usinada concêntrica
        const hubPts = [
            new THREE.Vector2(R_BORE, -0.04),
            new THREE.Vector2(R_HUB_OUT + 0.07, -0.02),
            new THREE.Vector2(R_HUB_OUT + 0.025, 0.04),
            new THREE.Vector2(R_HUB_OUT, 0.09),
            new THREE.Vector2(R_HUB_OUT, HUB_LEN - 0.05),
            new THREE.Vector2(R_HUB_OUT - 0.035, HUB_LEN),
            new THREE.Vector2(R_HUB_OUT - 0.075, HUB_LEN),
            new THREE.Vector2(R_HUB_OUT - 0.085, HUB_LEN - 0.022),
            new THREE.Vector2(R_BORE + 0.065, HUB_LEN - 0.022),
            new THREE.Vector2(R_BORE + 0.055, HUB_LEN),
            new THREE.Vector2(R_BORE + 0.022, HUB_LEN),
            new THREE.Vector2(R_BORE, HUB_LEN - 0.032),
            new THREE.Vector2(R_BORE, -0.04)
        ];
        const hubGeo = new THREE.LatheGeometry(hubPts, LATHE_SEGS);
        hubGeo.rotateX(Math.PI / 2);

        const outerFaceZ = HALF_GAP + FLANGE_THICK + FLANGE_BEVEL * 2;
        const rightHub = new THREE.Mesh(hubGeo, steelMaterial);
        rightHub.position.z = outerFaceZ - 0.01;
        partGroup.add(rightHub);

        const leftHub = new THREE.Mesh(hubGeo, steelMaterial);
        leftHub.rotation.y = Math.PI;
        leftHub.position.z = -(outerFaceZ - 0.01);
        partGroup.add(leftHub);

        // 3. Tambor cilíndrico com abertura frontal e janela circular traseira
        function wrapToCylinder(geo, rBase) {
            const pos = geo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i);
                const y = pos.getY(i);
                const z = pos.getZ(i);
                const theta = x / rBase;
                const r = rBase + z;
                pos.setXYZ(i, r * Math.cos(theta), r * Math.sin(theta), y);
            }
            pos.needsUpdate = true;
            geo.computeVertexNormals();
            return geo;
        }

        const R_DRUM_MID = 1.36;
        const DRUM_THICK = 0.16;
        const halfArcRad = ((234 * Math.PI) / 180) / 2;
        const arcHalfLen = halfArcRad * R_DRUM_MID;
        const halfZ = (HALF_GAP * 2 + 0.06) / 2;

        const drumShape = new THREE.Shape();
        drumShape.moveTo(-arcHalfLen, -halfZ);
        for (let i = 1; i <= DRUM_SEGS_X; i++) {
            drumShape.lineTo(-arcHalfLen + (2 * arcHalfLen * i) / DRUM_SEGS_X, -halfZ);
        }
        drumShape.lineTo(arcHalfLen, halfZ);
        for (let i = 1; i <= DRUM_SEGS_X; i++) {
            drumShape.lineTo(arcHalfLen - (2 * arcHalfLen * i) / DRUM_SEGS_X, halfZ);
        }
        drumShape.closePath();

        const windowHole = new THREE.Path();
        windowHole.absarc(0, 0, 0.43, 0, Math.PI * 2, true);
        drumShape.holes.push(windowHole);

        const drumGeo = new THREE.ExtrudeGeometry(drumShape, {
            depth: DRUM_THICK,
            bevelEnabled: true,
            bevelThickness: 0.02,
            bevelSize: 0.02,
            bevelSegments: BEVEL_SEGS,
            curveSegments: WINDOW_SEGS
        });
        drumGeo.translate(0, 0, -DRUM_THICK / 2);
        wrapToCylinder(drumGeo, R_DRUM_MID);
        partGroup.add(new THREE.Mesh(drumGeo, steelInnerMaterial));

        // 4. Ressalto / Bossa curva ao redor da janela traseira
        const bossShape = new THREE.Shape();
        bossShape.absarc(0, 0, 0.56, 0, Math.PI * 2, false);
        const bossHole = new THREE.Path();
        bossHole.absarc(0, 0, 0.42, 0, Math.PI * 2, true);
        bossShape.holes.push(bossHole);

        const bossGeo = new THREE.ExtrudeGeometry(bossShape, {
            depth: 0.10,
            bevelEnabled: true,
            bevelThickness: 0.028,
            bevelSize: 0.028,
            bevelSegments: BEVEL_SEGS,
            curveSegments: WINDOW_SEGS
        });
        bossGeo.translate(0, 0, -0.02);
        wrapToCylinder(bossGeo, R_DRUM_MID + DRUM_THICK / 2 - 0.01);
        partGroup.add(new THREE.Mesh(bossGeo, steelMaterial));

        // 5. Filetes de concordância entre tambor e flanges
        const filletGeo = new THREE.TorusGeometry(
            R_DRUM_MID + DRUM_THICK / 2 + 0.02,
            0.045,
            isMobile ? 10 : 14,
            isMobile ? 42 : 68,
            (234 * Math.PI) / 180
        );
        filletGeo.rotateZ(-(117 * Math.PI) / 180);

        const lFillet = new THREE.Mesh(filletGeo, steelMaterial);
        lFillet.position.z = -HALF_GAP;
        partGroup.add(lFillet);

        const rFillet = new THREE.Mesh(filletGeo, steelMaterial);
        rFillet.position.z = +HALF_GAP;
        partGroup.add(rFillet);

        partGroup.scale.setScalar(1.06);
        const pivot = new THREE.Group();
        pivot.add(partGroup);
        pivot.rotation.set(0.28, -0.65, 0.12);
        scene.add(pivot);

        // Sombra suave flutuante + halo discreto
        function makeRadialTex(stops) {
            const c = document.createElement('canvas');
            c.width = 128;
            c.height = 128;
            const ctx = c.getContext('2d');
            const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
            stops.forEach(([o, col]) => g.addColorStop(o, col));
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 128, 128);
            return new THREE.CanvasTexture(c);
        }

        const shadowPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(4.4, 2.2),
            new THREE.MeshBasicMaterial({
                map: makeRadialTex([
                    [0, 'rgba(3,6,20,0.58)'],
                    [0.55, 'rgba(5,9,28,0.24)'],
                    [1, 'rgba(5,9,28,0)']
                ]),
                transparent: true,
                depthWrite: false
            })
        );
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.set(0, -2.18, 0);
        scene.add(shadowPlane);

        const glowSprite = new THREE.Mesh(
            new THREE.PlaneGeometry(5.6, 5.6),
            new THREE.MeshBasicMaterial({
                map: makeRadialTex([
                    [0, 'rgba(78,93,220,0.24)'],
                    [0.6, 'rgba(48,63,191,0.08)'],
                    [1, 'rgba(15,22,66,0)']
                ]),
                transparent: true,
                depthWrite: false
            })
        );
        glowSprite.position.set(0, 0.1, -2.2);
        scene.add(glowSprite);

        // Interação (arraste horizontal no celular sem travar rolagem vertical + 360° completo no mouse)
        let isDragging = false;
        let pointerStartX = 0;
        let pointerStartY = 0;
        let prevX = 0;
        let prevY = 0;
        let activePointerType = 'mouse';
        let velX = 0;
        let velY = 0;
        let hoverTargetX = 0;
        let hoverTargetY = 0;
        let hoverX = 0;
        let hoverY = 0;

        const dom = renderer.domElement;

        dom.addEventListener('pointerdown', (e) => {
            activePointerType = e.pointerType || 'mouse';
            pointerStartX = e.clientX;
            pointerStartY = e.clientY;
            prevX = e.clientX;
            prevY = e.clientY;
            velX = 0;
            velY = 0;
            if (activePointerType === 'mouse') {
                isDragging = true;
                dom.setPointerCapture(e.pointerId);
                container.classList.add('is-dragging');
            }
        });

        dom.addEventListener('pointermove', (e) => {
            if (activePointerType !== 'mouse') {
                const totalDx = Math.abs(e.clientX - pointerStartX);
                const totalDy = Math.abs(e.clientY - pointerStartY);
                if (!isDragging && totalDx > 8 && totalDx > totalDy) {
                    isDragging = true;
                    container.classList.add('is-dragging');
                }
            }

            if (isDragging) {
                const dx = e.clientX - prevX;
                const dy = e.clientY - prevY;
                prevX = e.clientX;
                prevY = e.clientY;
                velY = dx * 0.009;
                velX = activePointerType === 'mouse' ? dy * 0.009 : 0;
                pivot.rotation.y += velY;
                pivot.rotation.x += velX;
            } else if (activePointerType === 'mouse') {
                const rect = dom.getBoundingClientRect();
                const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
                hoverTargetX = ny * 0.16;
                hoverTargetY = nx * 0.18;
            }
        });

        function stopDrag() {
            if (!isDragging) return;
            isDragging = false;
            container.classList.remove('is-dragging');
        }
        dom.addEventListener('pointerup', stopDrag);
        dom.addEventListener('pointercancel', stopDrag);
        dom.addEventListener('pointerleave', () => {
            hoverTargetX = 0;
            hoverTargetY = 0;
        });

        function handleResize() {
            const { w, h } = getDims();
            camera.aspect = w / h;
            camera.position.z = getIdealCameraZ(w, h);
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
        }

        window.addEventListener('resize', handleResize);
        if ('ResizeObserver' in window) {
            new ResizeObserver(handleResize).observe(container);
        }

        // Renderiza só quando visível na tela
        let isVisible = true;
        const clockStart = performance.now();

        if ('IntersectionObserver' in window) {
            const visObs = new IntersectionObserver((entries) => {
                isVisible = entries[0].isIntersecting;
            }, { threshold: 0.02 });
            visObs.observe(container);
        }

        function animate(now) {
            requestAnimationFrame(animate);
            if (!isVisible) return;

            const t = (now - clockStart) * 0.001;
            const floatY = Math.sin(t * 1.45) * 0.14;
            pivot.position.y = floatY;

            const shadowScale = 1 - floatY * 0.45;
            shadowPlane.scale.set(shadowScale, shadowScale, 1);
            shadowPlane.material.opacity = 0.85 - floatY * 0.6;

            if (!isDragging) {
                pivot.rotation.y += 0.0055 + velY;
                pivot.rotation.x += velX;
                const gentleTilt = 0.28 + Math.sin(t * 0.65) * 0.26;
                pivot.rotation.x += (gentleTilt - pivot.rotation.x) * 0.015;
                velX *= 0.92;
                velY *= 0.92;
            }

            hoverX += (hoverTargetX - hoverX) * 0.06;
            hoverY += (hoverTargetY - hoverY) * 0.06;
            camera.position.x = hoverY * 1.1;
            camera.position.y = 0.35 - hoverX * 0.9;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
        }

        // Render imediato do primeiro frame + inicia loop
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }

    function bootstrap() {
        const container = document.getElementById('floatingPart3D');
        if (!container) return;

        function start() {
            ensureThree(
                () => {
                    try {
                        mountScene(container);
                    } catch (e) {
                        renderFallbackImage(container);
                    }
                },
                () => renderFallbackImage(container)
            );
        }

        // Carrega quando o usuário chega a 600px da seção (não atrasa o Hero!)
        if ('IntersectionObserver' in window) {
            const bootObs = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting) {
                    bootObs.disconnect();
                    start();
                }
            }, { rootMargin: '600px 0px' });
            bootObs.observe(container);
        } else {
            start();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})();
