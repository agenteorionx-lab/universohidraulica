/**
 * PEÇA 3D FLUTUANTE — TORNEARIA FRESADORA UNIVERSO (v3.0 — Estável Desktop & Mobile)
 * - Sem dependência de IntersectionObserver (nunca trava invisível)
 * - Iluminação de estúdio 5-pontos que garante metal brilhante em qualquer GPU (WebGL1/WebGL2)
 * - PMREMGenerator opcional protegido por try/catch para reflexos extras
 * - Geometria adaptativa (LOD) leve no celular
 * - Fallback automático de CDN e imagem caso WebGL não esteja disponível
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
        let waited = 0;
        const timer = setInterval(() => {
            waited += 150;
            if (typeof window.THREE !== 'undefined') {
                clearInterval(timer);
                callback();
            } else if (waited >= 1800) {
                clearInterval(timer);
                const s = document.createElement('script');
                s.src = BACKUP_CDN;
                s.async = true;
                s.onload = () => (typeof window.THREE !== 'undefined' ? callback() : onFail());
                s.onerror = onFail;
                document.head.appendChild(s);
            }
        }, 150);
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

        const CURVE_SEGS = isMobile ? 36 : 64;
        const BEVEL_SEGS = isMobile ? 2 : 3;
        const LATHE_SEGS = isMobile ? 48 : 72;
        const DRUM_SEGS_X = isMobile ? 28 : 42;
        const WINDOW_SEGS = isMobile ? 28 : 44;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                antialias: true,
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
            const w = Math.max(Math.round(rect.width) || container.clientWidth || (window.innerWidth - 36), 260);
            const h = Math.max(Math.round(rect.height) || container.clientHeight || (isMobile ? 300 : 480), 260);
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
        renderer.setSize(initW, initH);
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.22;
        renderer.setClearColor(0x000000, 0);

        renderer.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
        }, false);

        container.insertBefore(renderer.domElement, container.firstChild);

        // Ambiente de Estúdio PMREM opcional (com proteção try/catch — nunca quebra se GPU não suportar)
        let hasEnvMap = false;
        try {
            if (renderer.capabilities && renderer.capabilities.isWebGL2) {
                const pmrem = new THREE.PMREMGenerator(renderer);
                pmrem.compileEquirectangularShader();

                const envScene = new THREE.Scene();
                envScene.background = new THREE.Color(0x111a42);

                const addPanel = (color, w, h, x, y, z, rx, ry, rz) => {
                    const m = new THREE.Mesh(
                        new THREE.PlaneGeometry(w, h),
                        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
                    );
                    m.position.set(x, y, z);
                    m.rotation.set(rx, ry, rz);
                    envScene.add(m);
                };

                addPanel(0xffffff, 12, 6, -6, 8, 6, Math.PI / 3, -Math.PI / 5, 0);
                addPanel(0xa8c5ff, 5, 12, 9, 1, 3, 0, -Math.PI / 2.2, 0);
                addPanel(0xffe184, 10, 3.5, 2, 7, -8, Math.PI / 4, Math.PI, 0);
                addPanel(0x2d4185, 16, 16, 0, -9, 0, -Math.PI / 2, 0, 0);
                addPanel(0xdbe8ff, 8, 3, 0, 2, 10, 0, Math.PI, 0);

                const envRT = pmrem.fromScene(envScene, 0.04);
                scene.environment = envRT.texture;
                pmrem.dispose();
                hasEnvMap = true;
            }
        } catch (e) {
            hasEnvMap = false;
        }

        // Iluminação de Estúdio 5-Pontos (garante visual metálico nítido mesmo sem PMREM em celulares antigos)
        const keyLight = new THREE.DirectionalLight(0xffffff, hasEnvMap ? 1.4 : 2.1);
        keyLight.position.set(5, 7, 6);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xc7dcff, hasEnvMap ? 0.7 : 1.35);
        fillLight.position.set(-5, 2, 6);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0x8bb0ff, hasEnvMap ? 1.15 : 1.7);
        rimLight.position.set(-6, 4, -5);
        scene.add(rimLight);

        const accentLight = new THREE.PointLight(0xffd24d, hasEnvMap ? 0.85 : 1.35, 22);
        accentLight.position.set(4.5, -3.5, 3.5);
        scene.add(accentLight);

        const hemiLight = new THREE.HemisphereLight(0xe6f0ff, 0x1d2b68, hasEnvMap ? 0.65 : 1.15);
        scene.add(hemiLight);

        const machinedTex = createMachinedTexture(THREE);

        const steelMaterial = new THREE.MeshStandardMaterial({
            color: 0xbcc8db,
            metalness: hasEnvMap ? 0.90 : 0.72,
            roughness: hasEnvMap ? 0.24 : 0.30,
            roughnessMap: machinedTex,
            envMapIntensity: 1.45
        });

        const steelInnerMaterial = new THREE.MeshStandardMaterial({
            color: 0x8f9fb8,
            metalness: hasEnvMap ? 0.88 : 0.68,
            roughness: hasEnvMap ? 0.34 : 0.38,
            roughnessMap: machinedTex,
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

        partGroup.scale.setScalar(0.98);
        const pivot = new THREE.Group();
        pivot.add(partGroup);
        pivot.position.y = 0.14;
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
            renderer.setSize(w, h);
        }

        window.addEventListener('resize', handleResize);

        // Checagem simples de visibilidade (imune a bugs de IntersectionObserver)
        const clockStart = performance.now();

        function animate(now) {
            requestAnimationFrame(animate);

            const rect = container.getBoundingClientRect();
            if (rect.bottom < -160 || rect.top > window.innerHeight + 160) {
                return;
            }

            const t = (now - clockStart) * 0.001;
            const floatY = Math.sin(t * 1.45) * 0.13;
            pivot.position.y = 0.14 + floatY;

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

        // Render imediato + inicia loop
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }

    function bootstrap() {
        const container = document.getElementById('floatingPart3D');
        if (!container) return;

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

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
        bootstrap();
    }
})();
