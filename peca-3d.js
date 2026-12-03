/**
 * PEÇA 3D FLUTUANTE — TORNEARIA FRESADORA UNIVERSO
 * Reconstrução paramétrica em WebGL (Three.js) com acabamento PBR de aço usinado CNC,
 * iluminação de estúdio procedural, flutuação suave, sombra dinâmica e rotação 360° interativa.
 */
(function () {
    function initFloatingPart3D() {
        const container = document.getElementById('floatingPart3D');
        if (!container || typeof THREE === 'undefined') return;

        // 1. Cena, Câmera e Renderer transparente (integrado direto sobre o fundo da página)
        const scene = new THREE.Scene();
        const width = container.clientWidth || 520;
        const height = container.clientHeight || 460;

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
        function getIdealCameraZ(w, h) {
            const aspect = w / Math.max(h, 1);
            if (aspect < 0.95) return 9.1;
            if (aspect < 1.15) return 8.3;
            return 7.6;
        }
        let baseCamZ = getIdealCameraZ(width, height);
        camera.position.set(0, 0.35, baseCamZ);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.setClearColor(0x000000, 0);
        container.appendChild(renderer.domElement);

        // 2. Ambiente de Estúdio Industrial Procedural (PMREM para reflexos metálicos realistas)
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();

        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x0e1535);

        // Softboxes de estúdio (branco frio, azul técnico e detalhe quente dourado da marca)
        function addStudioPanel(color, w, h, x, y, z, rx, ry, rz) {
            const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
            const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
            mesh.position.set(x, y, z);
            mesh.rotation.set(rx, ry, rz);
            envScene.add(mesh);
        }

        // Softbox principal superior-esquerdo (luz forte metálica)
        addStudioPanel(0xffffff, 12, 6, -6, 8, 6, Math.PI / 3, -Math.PI / 5, 0);
        // Faixa lateral direita azul-prata (recorte técnico)
        addStudioPanel(0xa8c5ff, 5, 12, 9, 1, 3, 0, -Math.PI / 2.2, 0);
        // Rim light superior traseiro quente sutil (reflexo elegante nas bordas)
        addStudioPanel(0xffe184, 10, 3.5, 2, 7, -8, Math.PI / 4, Math.PI, 0);
        // Preenchimento inferior suave (para não ficar preto embaixo)
        addStudioPanel(0x2d4185, 16, 16, 0, -9, 0, -Math.PI / 2, 0, 0);
        // Faixa frontal suave
        addStudioPanel(0xdbe8ff, 8, 3, 0, 2, 10, 0, Math.PI, 0);

        const envRT = pmrem.fromScene(envScene, 0.04);
        scene.environment = envRT.texture;
        pmrem.dispose();

        // 3. Luzes Direcionais de Apoio
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
        keyLight.position.set(5, 7, 6);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x7aa2ff, 1.1);
        rimLight.position.set(-6, 3, -5);
        scene.add(rimLight);

        const accentLight = new THREE.PointLight(0xffd24d, 0.75, 18);
        accentLight.position.set(4.5, -3.5, 3.5);
        scene.add(accentLight);

        const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x17204d, 0.55);
        scene.add(hemiLight);

        // 4. Textura Procedural de Micro-Usinagem (Torneamento / Aço Escovado)
        function createMachinedMaps() {
            const size = 512;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, size, size);

            // Micro-linhas sutis simulando passe de ferramenta CNC
            for (let y = 0; y < size; y++) {
                const v = 112 + Math.floor(Math.sin(y * 1.7) * 14 + (Math.random() - 0.5) * 18);
                ctx.fillStyle = `rgb(${v},${v},${v})`;
                ctx.fillRect(0, y, size, 1);
            }

            const tex = new THREE.CanvasTexture(canvas);
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.RepeatWrapping;
            tex.repeat.set(3, 3);
            return tex;
        }

        const machinedTex = createMachinedMaps();

        // Materiais PBR: Aço Usinado Principal + Aço Escurecido Interno / Furos
        const steelMaterial = new THREE.MeshPhysicalMaterial({
            color: 0xc8d2e2,
            metalness: 0.90,
            roughness: 0.25,
            roughnessMap: machinedTex,
            bumpMap: machinedTex,
            bumpScale: 0.004,
            clearcoat: 0.25,
            clearcoatRoughness: 0.28,
            envMapIntensity: 1.35
        });

        const steelInnerMaterial = new THREE.MeshPhysicalMaterial({
            color: 0xa4b2c8,
            metalness: 0.88,
            roughness: 0.34,
            roughnessMap: machinedTex,
            envMapIntensity: 1.15
        });

        const edgeLineMaterial = new THREE.LineBasicMaterial({
            color: 0xe6f0ff,
            transparent: true,
            opacity: 0.16
        });

        // 5. Construção Paramétrica Fiel da Peça (Carcaça / Cubo Flangeado Duplo com Abertura e Janela Radial)
        const partGroup = new THREE.Group();

        // Dimensões base (proporções fiéis às capturas de referência)
        const R_FLANGE = 1.66;
        const R_BORE = 0.62;
        const R_HUB_OUT = 0.84;
        const R_PCD = 1.19;
        const R_BOLT = 0.082;
        const FLANGE_THICK = 0.10;
        const FLANGE_BEVEL = 0.028;
        const HALF_GAP = 0.56;       // metade da distância entre faces internas dos flanges
        const HUB_LEN = 0.72;        // projeção externa de cada cubo

        // 5.1 Flanges Esquerdo e Direito (com furo central real + 6 furos de fixação reais)
        const flangeShape = new THREE.Shape();
        flangeShape.absarc(0, 0, R_FLANGE, 0, Math.PI * 2, false);

        // Furo central passante
        const centerHole = new THREE.Path();
        centerHole.absarc(0, 0, R_BORE, 0, Math.PI * 2, true);
        flangeShape.holes.push(centerHole);

        // 6 furos de fixação (3 de cada lado, exatamente como nas referências)
        const boltAnglesDeg = [-42, 0, 42, 138, 180, 222];
        boltAnglesDeg.forEach(deg => {
            const rad = (deg * Math.PI) / 180;
            const hx = Math.cos(rad) * R_PCD;
            const hy = Math.sin(rad) * R_PCD;
            const hPath = new THREE.Path();
            hPath.absarc(hx, hy, R_BOLT, 0, Math.PI * 2, true);
            flangeShape.holes.push(hPath);
        });

        const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
            depth: FLANGE_THICK,
            bevelEnabled: true,
            bevelThickness: FLANGE_BEVEL,
            bevelSize: FLANGE_BEVEL,
            bevelSegments: 4,
            curveSegments: 80
        });
        flangeGeo.center();

        const leftFlange = new THREE.Mesh(flangeGeo, steelMaterial);
        leftFlange.position.z = -(HALF_GAP + (FLANGE_THICK + FLANGE_BEVEL * 2) / 2);
        partGroup.add(leftFlange);

        const rightFlange = new THREE.Mesh(flangeGeo, steelMaterial);
        rightFlange.position.z = +(HALF_GAP + (FLANGE_THICK + FLANGE_BEVEL * 2) / 2);
        partGroup.add(rightFlange);

        // Linhas sutis nas arestas dos flanges para nitidez industrial
        const flangeEdges = new THREE.EdgesGeometry(flangeGeo, 32);
        const leftFlangeLines = new THREE.LineSegments(flangeEdges, edgeLineMaterial);
        leftFlangeLines.position.copy(leftFlange.position);
        partGroup.add(leftFlangeLines);

        const rightFlangeLines = new THREE.LineSegments(flangeEdges, edgeLineMaterial);
        rightFlangeLines.position.copy(rightFlange.position);
        partGroup.add(rightFlangeLines);

        // 5.2 Cubos Coaxiais Esquerdo e Direito (LatheGeometry com filete na base + anel duplo chanfrado na ponta)
        function createHubGeometry() {
            const z0 = 0;
            const zEnd = HUB_LEN;
            const pts = [
                // Base interna no flange
                new THREE.Vector2(R_BORE, z0 - 0.04),
                // Base externa com filete suave de concordância junto ao flange
                new THREE.Vector2(R_HUB_OUT + 0.07, z0 - 0.02),
                new THREE.Vector2(R_HUB_OUT + 0.025, z0 + 0.04),
                new THREE.Vector2(R_HUB_OUT, z0 + 0.09),
                // Parede externa do cubo
                new THREE.Vector2(R_HUB_OUT, zEnd - 0.05),
                // Chanfro externo da ponta
                new THREE.Vector2(R_HUB_OUT - 0.035, zEnd),
                // Face frontal usinada com leve rebaixo / anel concêntrico (fiel às fotos)
                new THREE.Vector2(R_HUB_OUT - 0.075, zEnd),
                new THREE.Vector2(R_HUB_OUT - 0.085, zEnd - 0.022),
                new THREE.Vector2(R_BORE + 0.065, zEnd - 0.022),
                new THREE.Vector2(R_BORE + 0.055, zEnd),
                // Chanfro interno da boca do furo
                new THREE.Vector2(R_BORE + 0.022, zEnd),
                new THREE.Vector2(R_BORE, zEnd - 0.032),
                // Parede interna do furo central
                new THREE.Vector2(R_BORE, z0 - 0.04)
            ];
            const geo = new THREE.LatheGeometry(pts, 84);
            // LatheGeometry gira em torno do eixo Y -> rotacionar para eixo Z
            geo.rotateX(Math.PI / 2);
            return geo;
        }

        const hubGeo = createHubGeometry();
        const outerFaceZ = HALF_GAP + FLANGE_THICK + FLANGE_BEVEL * 2;

        const rightHub = new THREE.Mesh(hubGeo, steelMaterial);
        rightHub.position.z = outerFaceZ - 0.01;
        partGroup.add(rightHub);

        const leftHub = new THREE.Mesh(hubGeo, steelMaterial);
        leftHub.rotation.y = Math.PI;
        leftHub.position.z = -(outerFaceZ - 0.01);
        partGroup.add(leftHub);

        // 5.3 Tambor Cilíndrico Central com Abertura Ampla Frontal e Janela Circular Traseira Real
        // Técnica: ExtrudeGeometry plano com furo real -> dobrado exatamente em coordenadas cilíndricas!
        function createCurvedDrumWithWindow(rMid, thickness, arcDeg, widthZ, holeRadius, holeAngleOffset) {
            const halfArcRad = ((arcDeg * Math.PI) / 180) / 2;
            const arcHalfLen = halfArcRad * rMid;
            const halfZ = widthZ / 2;

            // Subdividir o retângulo plano para que a curvatura cilíndrica fique super suave
            const shape = new THREE.Shape();
            const segsX = 48;
            // Borda inferior (z = -halfZ)
            shape.moveTo(-arcHalfLen, -halfZ);
            for (let i = 1; i <= segsX; i++) {
                shape.lineTo(-arcHalfLen + (2 * arcHalfLen * i) / segsX, -halfZ);
            }
            // Borda direita
            shape.lineTo(arcHalfLen, halfZ);
            // Borda superior (z = +halfZ)
            for (let i = 1; i <= segsX; i++) {
                shape.lineTo(arcHalfLen - (2 * arcHalfLen * i) / segsX, halfZ);
            }
            shape.closePath();

            // Furo circular real na parede do tambor
            if (holeRadius > 0) {
                const holePath = new THREE.Path();
                holePath.absarc(holeAngleOffset * rMid, 0, holeRadius, 0, Math.PI * 2, true);
                shape.holes.push(holePath);
            }

            const geo = new THREE.ExtrudeGeometry(shape, {
                depth: thickness,
                bevelEnabled: true,
                bevelThickness: 0.02,
                bevelSize: 0.02,
                bevelSegments: 3,
                curveSegments: 48
            });

            // Centralizar a profundidade (thickness) em torno de 0
            geo.translate(0, 0, -thickness / 2);

            // Dobrar em cilindro: x -> ângulo theta, y -> Z axial, z -> raio radial
            const pos = geo.attributes.position;
            for (let i = 0; i < pos.count; i++) {
                const x = pos.getX(i);
                const y = pos.getY(i);
                const z = pos.getZ(i);

                const theta = x / rMid;
                const r = rMid + z;

                const nx = r * Math.cos(theta);
                const ny = r * Math.sin(theta);
                const nz = y;

                pos.setXYZ(i, nx, ny, nz);
            }

            pos.needsUpdate = true;
            geo.computeVertexNormals();
            return geo;
        }

        // Parede principal do tambor cobrindo 235° (deixando a abertura frontal ampla de 125°)
        // Furo radial grande bem no centro da parede fechada (theta = 0)
        const R_DRUM_MID = 1.36;
        const DRUM_THICK = 0.16;
        const drumGeo = createCurvedDrumWithWindow(R_DRUM_MID, DRUM_THICK, 234, HALF_GAP * 2 + 0.06, 0.43, 0);
        const drumMesh = new THREE.Mesh(drumGeo, steelInnerMaterial);
        partGroup.add(drumMesh);

        // 5.4 Ressalto / Bossa Curva Externa Chanfrada ao redor do furo lateral (fiel às Imagens 4 e 5)
        const bossRingShape = new THREE.Shape();
        bossRingShape.absarc(0, 0, 0.56, 0, Math.PI * 2, false);
        const bossInnerHole = new THREE.Path();
        bossInnerHole.absarc(0, 0, 0.42, 0, Math.PI * 2, true);
        bossRingShape.holes.push(bossInnerHole);

        const bossGeo = new THREE.ExtrudeGeometry(bossRingShape, {
            depth: 0.10,
            bevelEnabled: true,
            bevelThickness: 0.03,
            bevelSize: 0.03,
            bevelSegments: 4,
            curveSegments: 48
        });
        bossGeo.translate(0, 0, -0.02);

        const bossPos = bossGeo.attributes.position;
        const R_BOSS_BASE = R_DRUM_MID + DRUM_THICK / 2 - 0.01;
        for (let i = 0; i < bossPos.count; i++) {
            const x = bossPos.getX(i);
            const y = bossPos.getY(i);
            const z = bossPos.getZ(i);
            const theta = x / R_BOSS_BASE;
            const r = R_BOSS_BASE + z;
            bossPos.setXYZ(i, r * Math.cos(theta), r * Math.sin(theta), y);
        }
        bossPos.needsUpdate = true;
        bossGeo.computeVertexNormals();
        const bossMesh = new THREE.Mesh(bossGeo, steelMaterial);
        partGroup.add(bossMesh);

        // 5.5 Anéis de concordância (filetes internos) entre o tambor e os dois flanges
        const filletGeo = new THREE.TorusGeometry(R_DRUM_MID + DRUM_THICK / 2 + 0.02, 0.045, 14, 72, (234 * Math.PI) / 180);
        filletGeo.rotateZ(-(117 * Math.PI) / 180);
        const leftFillet = new THREE.Mesh(filletGeo, steelMaterial);
        leftFillet.position.z = -HALF_GAP;
        partGroup.add(leftFillet);

        const rightFillet = new THREE.Mesh(filletGeo, steelMaterial);
        rightFillet.position.z = +HALF_GAP;
        partGroup.add(rightFillet);

        // Centraliza e define a orientação inicial elegante em 3/4 (mostrando profundidade e aberturas)
        partGroup.scale.setScalar(1.06);
        const pivot = new THREE.Group();
        pivot.add(partGroup);
        pivot.rotation.set(0.28, -0.65, 0.12);
        scene.add(pivot);

        // 6. Sombra Suave Flutuante no Plano Inferior (reforça o efeito de levitação 3D na página)
        function createSoftShadowTexture() {
            const c = document.createElement('canvas');
            c.width = 256;
            c.height = 256;
            const ctx = c.getContext('2d');
            const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
            grad.addColorStop(0, 'rgba(3, 6, 20, 0.58)');
            grad.addColorStop(0.55, 'rgba(5, 9, 28, 0.24)');
            grad.addColorStop(1, 'rgba(5, 9, 28, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 256, 256);
            return new THREE.CanvasTexture(c);
        }

        const shadowPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(4.4, 2.2),
            new THREE.MeshBasicMaterial({
                map: createSoftShadowTexture(),
                transparent: true,
                depthWrite: false
            })
        );
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.set(0, -2.18, 0);
        scene.add(shadowPlane);

        // Halo sutil de luz técnica atrás da peça (glow ambiente discreto)
        function createBackGlowTexture() {
            const c = document.createElement('canvas');
            c.width = 256;
            c.height = 256;
            const ctx = c.getContext('2d');
            const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
            grad.addColorStop(0, 'rgba(78, 93, 220, 0.24)');
            grad.addColorStop(0.6, 'rgba(48, 63, 191, 0.08)');
            grad.addColorStop(1, 'rgba(15, 22, 66, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 256, 256);
            return new THREE.CanvasTexture(c);
        }

        const glowSprite = new THREE.Mesh(
            new THREE.PlaneGeometry(5.6, 5.6),
            new THREE.MeshBasicMaterial({
                map: createBackGlowTexture(),
                transparent: true,
                depthWrite: false
            })
        );
        glowSprite.position.set(0, 0.1, -2.2);
        scene.add(glowSprite);

        // 7. Interação Suave (Arrastar para girar 360° + Inércia + Parallax no desktop sem travar scroll no celular)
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
            if (activePointerType !== 'mouse' && e.buttons !== 0) {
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

        // 8. Responsividade
        function handleResize() {
            const w = container.clientWidth;
            const h = container.clientHeight;
            if (!w || !h) return;
            camera.aspect = w / h;
            baseCamZ = getIdealCameraZ(w, h);
            camera.position.z = baseCamZ;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        }

        window.addEventListener('resize', handleResize);

        // 9. Loop de Animação (só renderiza quando visível na tela)
        let isVisible = true;
        let clockStart = performance.now();

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                isVisible = entries[0].isIntersecting;
            }, { threshold: 0.05 });
            observer.observe(container);
        }

        function animate(now) {
            requestAnimationFrame(animate);
            if (!isVisible) return;

            const t = (now - clockStart) * 0.001;

            // Flutuação elegante + sombra sincronizada
            const floatY = Math.sin(t * 1.45) * 0.14;
            pivot.position.y = floatY;
            const shadowScale = 1 - floatY * 0.45;
            shadowPlane.scale.set(shadowScale, shadowScale, 1);
            shadowPlane.material.opacity = 0.85 - floatY * 0.6;

            // Rotação contínua sofisticada + damping suave após arrastar
            if (!isDragging) {
                pivot.rotation.y += 0.0055 + velY;
                pivot.rotation.x += velX;
                // Inclinação suave que revela a peça em todos os ângulos (furos, abertura e cubos)
                const gentleTilt = 0.28 + Math.sin(t * 0.65) * 0.26;
                pivot.rotation.x += (gentleTilt - pivot.rotation.x) * 0.015;
                velX *= 0.92;
                velY *= 0.92;
            }

            // Parallax suave da câmera ao mover o mouse
            hoverX += (hoverTargetX - hoverX) * 0.06;
            hoverY += (hoverTargetY - hoverY) * 0.06;
            camera.position.x = hoverY * 1.1;
            camera.position.y = 0.35 - hoverX * 0.9;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
        }

        requestAnimationFrame(animate);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initFloatingPart3D);
    } else {
        initFloatingPart3D();
    }
})();
