import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

const Transformer3D = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    const currentRef = mountRef.current;
    if (!currentRef) return;

    // Get dimensions of container
    let width = currentRef.clientWidth || 240;
    let height = currentRef.clientHeight || 240;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup - Positioned for a perfect 3D overview of the rotating model
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 2.1, 3.1);
    camera.lookAt(0, 1.15, 0);

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Style the canvas absolute to prevent infinite layout resizing loops
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';

    currentRef.appendChild(renderer.domElement);

    // 4. Advanced Lighting to match the cinematic uploop
    const ambientLight = new THREE.AmbientLight(0x1a4670, 2.2); // Vibrant glowing blue ambient fill
    scene.add(ambientLight);

    // Strong top-down light to illuminate horizontal surfaces (top cover, base plate)
    const topLight = new THREE.DirectionalLight(0xffffff, 4.5);
    topLight.position.set(0, 8, 0);
    scene.add(topLight);

    // Strong white key light from front-right-top for specular highlights
    const keyLight = new THREE.DirectionalLight(0xffffff, 4.0);
    keyLight.position.set(3, 6, 4);
    scene.add(keyLight);

    // Soft cyan fill light from front-left for secondary highlights
    const fillLight = new THREE.DirectionalLight(0x8ae6ff, 2.5);
    fillLight.position.set(-4, 3, 2);
    scene.add(fillLight);

    // Rim light from the back to highlight contours with a glowing blue edge
    const rimLight = new THREE.DirectionalLight(0x00f5ff, 4.0);
    rimLight.position.set(0, 2, -6);
    scene.add(rimLight);

    // Multiple Point Lights around the base to simulate the neon glowing scan rings uplight
    const uplight1 = new THREE.PointLight(0x00f5ff, 9.0, 5);
    uplight1.position.set(1.5, 0.2, 1.2);
    scene.add(uplight1);

    const uplight2 = new THREE.PointLight(0x00f5ff, 9.0, 5);
    uplight2.position.set(-1.5, 0.2, -1.2);
    scene.add(uplight2);

    const uplight3 = new THREE.PointLight(0x00f5ff, 9.0, 5);
    uplight3.position.set(-1.5, 0.2, 1.2);
    scene.add(uplight3);

    const uplight4 = new THREE.PointLight(0x00f5ff, 9.0, 5);
    uplight4.position.set(1.5, 0.2, -1.2);
    scene.add(uplight4);

    // Subtly colored back fill light (subtle magenta sci-fi contrast)
    const backLight = new THREE.PointLight(0xff00d4, 2.0, 6);
    backLight.position.set(0, 2, -3);
    scene.add(backLight);

    // 5. Materials Tracking Arrays (for cleanup)
    const geometries = [];
    const materials = [];

    // Helper to generate a sci-fi canvas-based holographic text label sprite (larger fonts)
    const createHUDLabel = (text, header = 'TELEMETRY STATUS', color = '#00f5ff') => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 512, 128);
      
      // Semi-transparent background
      ctx.fillStyle = 'rgba(5, 12, 26, 0.85)';
      ctx.beginPath();
      ctx.roundRect(8, 8, 496, 112, 12);
      ctx.fill();
      
      // Thin cyan frame border
      ctx.strokeStyle = color;
      ctx.lineWidth = 3.0;
      ctx.stroke();
      
      // Cyber corner bracket notches
      ctx.fillStyle = color;
      const notch = 12;
      const length = 20;
      const thick = 4;
      // Top-Left
      ctx.fillRect(notch, notch, length, thick);
      ctx.fillRect(notch, notch, thick, length);
      // Top-Right
      ctx.fillRect(512 - notch - length, notch, length, thick);
      ctx.fillRect(512 - notch - thick, notch, thick, length);
      // Bottom-Left
      ctx.fillRect(notch, 128 - notch - thick, length, thick);
      ctx.fillRect(notch, 128 - notch - length, thick, length);
      // Bottom-Right
      ctx.fillRect(512 - notch - length, 128 - notch - thick, length, thick);
      ctx.fillRect(512 - notch - thick, 128 - notch - length, thick, length);
      
      // Tech category text header
      ctx.font = 'bold 18px monospace';
      ctx.fillStyle = color;
      ctx.fillText(header.toUpperCase(), 32, 45);
      
      // Telemetry parameter value text (much larger and bold)
      ctx.font = 'bold 30px monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, 32, 90);
      
      const texture = new THREE.CanvasTexture(canvas);
      const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true });
      materials.push(spriteMaterial);
      geometries.push(texture);
      const sprite = new THREE.Sprite(spriteMaterial);
      sprite.scale.set(1.05, 0.26, 1);
      return sprite;
    };

    // Metallic translucent blue-cyan holographic material with increased emissive glow
    const glowMaterial = new THREE.MeshPhongMaterial({
      color: 0x00aaff,
      emissive: 0x0044aa, // Brighter glowing blue base
      specular: 0x00f5ff,
      shininess: 65,
      transparent: true,
      opacity: 0.22, // slightly denser to display internal lighting better
      side: THREE.DoubleSide
    });
    materials.push(glowMaterial);

    // CAD style glowing edge outline material (primary wireframe)
    const outlineMaterial = new THREE.LineBasicMaterial({
      color: 0x00f5ff,
      transparent: true,
      opacity: 0.95
    });
    materials.push(outlineMaterial);

    // Soft neon bloom edge outline material (edge halo glow)
    const bloomMaterial = new THREE.LineBasicMaterial({
      color: 0x00f5ff,
      transparent: true,
      opacity: 0.45
    });
    materials.push(bloomMaterial);

    // 6. Building the Procedural 3D Holographic Transformer Group
    const transformerGroup = new THREE.Group();
    transformerGroup.scale.set(1.45, 1.45, 1.45);

    // Helper to add parts with solid volumes, outline edges, and secondary neon bloom halos
    const addPart = (geometry, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const mesh = new THREE.Mesh(geometry, glowMaterial);
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      transformerGroup.add(mesh);

      const edges = new THREE.EdgesGeometry(geometry);
      const line = new THREE.LineSegments(edges, outlineMaterial);
      line.position.set(x, y, z);
      line.rotation.set(rx, ry, rz);
      transformerGroup.add(line);

      // Edge bloom halo (slightly scaled up)
      const bloomLine = new THREE.LineSegments(edges, bloomMaterial);
      bloomLine.position.set(x, y, z);
      bloomLine.rotation.set(rx, ry, rz);
      bloomLine.scale.set(1.025, 1.025, 1.025);
      transformerGroup.add(bloomLine);
      
      geometries.push(geometry, edges);
      return mesh;
    };

    // Main Core Tank
    addPart(new THREE.BoxGeometry(1.3, 1.1, 0.9), 0, 0.65, 0);

    // Internal pulsating core point light emanating from the transformer center
    const coreLight = new THREE.PointLight(0x00f5ff, 15.0, 3.5);
    coreLight.position.set(0, 0.65, 0);
    scene.add(coreLight);

    // Base Rails
    addPart(new THREE.BoxGeometry(0.12, 0.1, 1.7), -0.5, 0.05, 0);
    addPart(new THREE.BoxGeometry(0.12, 0.1, 1.7), 0.5, 0.05, 0);

    // Cooling Fins/Radiators on Left and Right sides
    const zOffsets = [-0.3, -0.15, 0, 0.15, 0.3];
    zOffsets.forEach(zo => {
      // Left fins
      addPart(new THREE.BoxGeometry(0.08, 0.9, 0.7), -0.73, 0.65, zo);
      // Right fins
      addPart(new THREE.BoxGeometry(0.08, 0.9, 0.7), 0.73, 0.65, zo);
    });

    // Manifold pipes linking the radiator cooling fins back into the main tank
    addPart(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 12), -0.73, 1.05, 0, Math.PI / 2, 0, 0);
    addPart(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 12), -0.73, 0.25, 0, Math.PI / 2, 0, 0);
    addPart(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 12), 0.73, 1.05, 0, Math.PI / 2, 0, 0);
    addPart(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 12), 0.73, 0.25, 0, Math.PI / 2, 0, 0);

    // Conservator Tank on top (rotated horizontally along x-axis)
    addPart(new THREE.CylinderGeometry(0.16, 0.16, 0.7, 16), 0, 1.45, -0.25, 0, 0, Math.PI / 2);
    // Support Brackets
    addPart(new THREE.BoxGeometry(0.04, 0.25, 0.04), -0.2, 1.28, -0.25);
    addPart(new THREE.BoxGeometry(0.04, 0.25, 0.04), 0.2, 1.28, -0.25);

    // Buchholz Relay device between main tank and conservator
    addPart(new THREE.CylinderGeometry(0.05, 0.05, 0.15, 12), -0.1, 1.35, -0.25, 0, 0, Math.PI / 4);

    // Pressure Relief device explosion vent pipe
    addPart(new THREE.CylinderGeometry(0.035, 0.035, 0.35, 12), 0.35, 1.35, -0.2);
    addPart(new THREE.SphereGeometry(0.05, 12, 12), 0.35, 1.52, -0.2);

    // SCADA Diagnostic Control Box (Cabinet) mounted on front
    addPart(new THREE.BoxGeometry(0.48, 0.52, 0.18), 0, 0.52, 0.47);
    
    // Status LEDs on the SCADA cabinet front panel
    const ledGeo = new THREE.SphereGeometry(0.022, 8, 8);
    const ledGreen = new THREE.MeshBasicMaterial({ color: 0x00ff9d });
    const ledRed = new THREE.MeshBasicMaterial({ color: 0xff0055 });
    const ledBlue = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
    materials.push(ledGreen, ledRed, ledBlue);
    geometries.push(ledGeo);

    const meshGreen = new THREE.Mesh(ledGeo, ledGreen);
    meshGreen.position.set(-0.13, 0.62, 0.57);
    transformerGroup.add(meshGreen);

    const meshBlue = new THREE.Mesh(ledGeo, ledBlue);
    meshBlue.position.set(0, 0.62, 0.57);
    transformerGroup.add(meshBlue);

    const meshRed = new THREE.Mesh(ledGeo, ledRed);
    meshRed.position.set(0.13, 0.62, 0.57);
    transformerGroup.add(meshRed);

    // HV Bushings (Insulators) - Spaced along the x-axis at z = 0.15
    const addHVBushing = (bx, bz) => {
      // Base flange
      addPart(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 8), bx, 1.22, bz);
      // Core cylinder
      addPart(new THREE.CylinderGeometry(0.03, 0.05, 0.22, 8), bx, 1.35, bz);
      // Ribbed rings
      addPart(new THREE.CylinderGeometry(0.07, 0.07, 0.03, 8), bx, 1.30, bz);
      addPart(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 8), bx, 1.38, bz);
      // Terminal metal pin
      addPart(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), bx, 1.48, bz);
    };
    addHVBushing(-0.35, 0.15);
    addHVBushing(0, 0.15);
    addHVBushing(0.35, 0.15);

    // Overhead wiring lines (busbar) linking HV bushing tips
    const pts = [
      new THREE.Vector3(-0.35, 1.5, 0.15),
      new THREE.Vector3(0, 1.5, 0.15),
      new THREE.Vector3(0.35, 1.5, 0.15)
    ];
    const wireGeo = new THREE.BufferGeometry().setFromPoints(pts);
    geometries.push(wireGeo);
    const wireMat = new THREE.LineBasicMaterial({ color: 0x00f5ff });
    materials.push(wireMat);
    const wire = new THREE.Line(wireGeo, wireMat);
    transformerGroup.add(wire);

    // Tiny energy charges traveling along the overhead wire
    const chargeGeo = new THREE.SphereGeometry(0.016, 8, 8);
    geometries.push(chargeGeo);
    const chargeMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
    materials.push(chargeMat);

    const charge1 = new THREE.Mesh(chargeGeo, chargeMat);
    const charge2 = new THREE.Mesh(chargeGeo, chargeMat);
    transformerGroup.add(charge1);
    transformerGroup.add(charge2);

    // LV Bushings - Spaced along the x-axis at z = -0.05
    const addLVBushing = (lx, lz) => {
      addPart(new THREE.CylinderGeometry(0.02, 0.03, 0.10, 8), lx, 1.25, lz);
      addPart(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 6), lx, 1.32, lz);
    };
    addLVBushing(-0.3, -0.05);
    addLVBushing(-0.1, -0.05);
    addLVBushing(0.1, -0.05);
    addLVBushing(0.3, -0.05);

    // Holographic HUD Telemetry Label Sprites hovering around the transformer
    const spriteTwin = createHUDLabel('GRID TWIN: SENTINEL-T01', 'STATUS REPORT', '#00f5ff');
    spriteTwin.position.set(0, 1.75, 0);
    transformerGroup.add(spriteTwin);

    const spriteTemp = createHUDLabel('TEMP: 68.4 °C', 'THERMAL TELEMETRY', '#00ffff');
    spriteTemp.position.set(0.75, 1.25, 0.3);
    transformerGroup.add(spriteTemp);

    const spriteLoad = createHUDLabel('LOAD: 76%', 'ASSET DISPATCH', '#ff00d4');
    spriteLoad.position.set(-0.75, 1.05, 0.3);
    transformerGroup.add(spriteLoad);

    const spriteOil = createHUDLabel('OIL LEVEL: NORMAL', 'FLUID CONSERVATION', '#00ff9d');
    spriteOil.position.set(0.65, 0.4, 0.45);
    transformerGroup.add(spriteOil);

    scene.add(transformerGroup);

    // 7. Dynamic Sensor Nodes (blinking beacon dots attached to the rotating group)
    const tempNodeGeo = new THREE.SphereGeometry(0.06, 16, 16);
    geometries.push(tempNodeGeo);
    const tempNodeMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
    materials.push(tempNodeMat);
    const tempNode = new THREE.Mesh(tempNodeGeo, tempNodeMat);
    tempNode.position.set(0, 1.5, 0.15); // middle HV bushing
    transformerGroup.add(tempNode);

    const gasNodeGeo = new THREE.SphereGeometry(0.06, 16, 16);
    geometries.push(gasNodeGeo);
    const gasNodeMat = new THREE.MeshBasicMaterial({ color: 0xff00d4 });
    materials.push(gasNodeMat);
    const gasNode = new THREE.Mesh(gasNodeGeo, gasNodeMat);
    gasNode.position.set(-0.8, 0.65, 0); // left cooling fins
    transformerGroup.add(gasNode);

    const oilNodeGeo = new THREE.SphereGeometry(0.06, 16, 16);
    geometries.push(oilNodeGeo);
    const oilNodeMat = new THREE.MeshBasicMaterial({ color: 0x00ff9d });
    materials.push(oilNodeMat);
    const oilNode = new THREE.Mesh(oilNodeGeo, oilNodeMat);
    oilNode.position.set(0, 0.65, 0.46); // front of the main tank
    transformerGroup.add(oilNode);

    // 8. Bottom Concentric Scanner Pedestal with scanning loops
    const ringGroup = new THREE.Group();
    ringGroup.scale.set(1.45, 1.45, 1.45);

    // Outer scanning ring (bright cyan)
    const ringGeo1 = new THREE.RingGeometry(1.9, 1.96, 64);
    geometries.push(ringGeo1);
    ringGeo1.rotateX(-Math.PI / 2);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x00f5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });
    materials.push(ringMat1);
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.position.y = 0.01;
    ringGroup.add(ring1);

    // Middle scanning ring (cyan)
    const ringGeo3 = new THREE.RingGeometry(1.65, 1.70, 64);
    geometries.push(ringGeo3);
    ringGeo3.rotateX(-Math.PI / 2);
    const ringMat3 = new THREE.MeshBasicMaterial({ color: 0x00f5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.5 });
    materials.push(ringMat3);
    const ring3 = new THREE.Mesh(ringGeo3, ringMat3);
    ring3.position.y = 0.01;
    ringGroup.add(ring3);

    // Inner scanning ring (cyan)
    const ringGeo2 = new THREE.RingGeometry(1.38, 1.42, 64);
    geometries.push(ringGeo2);
    ringGeo2.rotateX(-Math.PI / 2);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x00f5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
    materials.push(ringMat2);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.position.y = 0.01;
    ringGroup.add(ring2);

    // Base scan plate (very translucent cyan disc)
    const discGeo = new THREE.CylinderGeometry(1.9, 1.9, 0.02, 32);
    geometries.push(discGeo);
    const discMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.06 });
    materials.push(discMat);
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = 0.005;
    ringGroup.add(disc);

    scene.add(ringGroup);

    // 9. Rising Particle Energy Streams (enhanced for stronger emanating light look)
    const particleCount = 80;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.5 + Math.random() * 1.3;
      positions[i * 3] = Math.cos(angle) * radius; // x
      positions[i * 3 + 1] = Math.random() * 2.5;  // y
      positions[i * 3 + 2] = Math.sin(angle) * radius; // z
      
      velocities.push(0.007 + Math.random() * 0.015);
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometries.push(particleGeo);

    const particleMat = new THREE.PointsMaterial({
      color: 0x00f5ff,
      size: 0.065,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    materials.push(particleMat);

    const particles = new THREE.Points(particleGeo, particleMat);
    particles.scale.set(1.45, 1.45, 1.45);
    scene.add(particles);

    // 10. Interactive Mouse Parallax Handler
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e) => {
      const rect = currentRef.getBoundingClientRect();
      mouseX = (e.clientX - rect.left - width / 2) / (width / 2);
      mouseY = (e.clientY - rect.top - height / 2) / (height / 2);
    };

    currentRef.addEventListener('mousemove', handleMouseMove);

    // 11. Animation Loop
    const startTime = performance.now();
    let animationFrameId;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = (performance.now() - startTime) / 1000;

      // Mouse parallax shift on camera position
      targetX = mouseX * 1.5;  // Camera horizontal shift range
      targetY = mouseY * 0.7;  // Camera vertical shift range
      camera.position.x += (targetX - camera.position.x) * 0.08;
      camera.position.y += ((2.1 + targetY) - camera.position.y) * 0.08;
      camera.lookAt(0, 1.15, 0);

      // Rotate the entire transformer group in 3D space
      transformerGroup.rotation.y = elapsedTime * 0.35;

      // Pulse internal core light intensity to simulate flowing power telemetry
      coreLight.intensity = 15.0 + Math.sin(elapsedTime * 6) * 6.0;

      // Animate charge carriers traveling along the overhead busbar
      const pathProgress1 = (elapsedTime * 0.45) % 1.0;
      const pathProgress2 = ((elapsedTime + 0.5) * 0.45) % 1.0;
      charge1.position.set(-0.35 + pathProgress1 * 0.7, 1.5, 0.15);
      charge2.position.set(-0.35 + pathProgress2 * 0.7, 1.5, 0.15);

      // Pulsing sensor nodes size
      const pulseScale = 1 + Math.sin(elapsedTime * 4.5) * 0.15;
      tempNode.scale.set(pulseScale, pulseScale, pulseScale);
      gasNode.scale.set(pulseScale, pulseScale, pulseScale);
      oilNode.scale.set(pulseScale, pulseScale, pulseScale);

      // Rotate scanner base rings in opposite directions
      ring1.rotation.y = elapsedTime * 0.12;
      ring2.rotation.y = -elapsedTime * 0.18;
      if (ring3) ring3.rotation.y = elapsedTime * 0.06;

      // Animate energy particles rising up
      const positionsArr = particles.geometry.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        positionsArr[i * 3 + 1] += velocities[i];
        
        if (positionsArr[i * 3 + 1] > 2.6) {
          positionsArr[i * 3 + 1] = 0;
          const angle = Math.random() * Math.PI * 2;
          const radius = 0.6 + Math.random() * 1.2;
          positionsArr[i * 3] = Math.cos(angle) * radius;
          positionsArr[i * 3 + 2] = Math.sin(angle) * radius;
        }
      }
      particles.geometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // 12. Handle container resizing
    let lastWidth = width;
    let lastHeight = height;

    const resizeObserver = new ResizeObserver(() => {
      if (!currentRef) return;
      const newWidth = currentRef.clientWidth || 240;
      const newHeight = currentRef.clientHeight || 240;

      if (newWidth !== lastWidth || newHeight !== lastHeight) {
        lastWidth = newWidth;
        lastHeight = newHeight;
        width = newWidth;
        height = newHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      }
    });
    resizeObserver.observe(currentRef);

    // 13. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      if (currentRef) {
        currentRef.removeEventListener('mousemove', handleMouseMove);
        resizeObserver.disconnect();
        try {
          currentRef.removeChild(renderer.domElement);
        } catch (e) {
          // Already removed
        }
      }
      
      geometries.forEach(geo => geo.dispose());
      materials.forEach(mat => mat.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full min-h-[220px] relative select-none">
      <div 
        ref={mountRef} 
        className="w-full h-full relative flex items-center justify-center cursor-grab active:cursor-grabbing" 
      />
    </div>
  );
};

export default Transformer3D;
