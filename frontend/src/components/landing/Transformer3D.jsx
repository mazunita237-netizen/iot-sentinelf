import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

const Transformer3D = () => {
  const mountRef = useRef(null);
  const tempLabelRef = useRef(null);
  const gasLabelRef = useRef(null);
  const oilLabelRef = useRef(null);

  useEffect(() => {
    const currentRef = mountRef.current;
    if (!currentRef) return;

    // Get dimensions of container
    let width = currentRef.clientWidth || 240;
    let height = currentRef.clientHeight || 240;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup - Positioned slightly above looking down for isometric view
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 3.6, 6.2);
    camera.lookAt(0, 1.1, 0);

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

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.15);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x00f5ff, 2.0, 15);
    pointLight1.position.set(2, 4, 3);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xff00d4, 1.5, 15);
    pointLight2.position.set(-2, 1, -3);
    scene.add(pointLight2);

    // 5. Materials Tracking Arrays
    const geometries = [];
    const materials = [];

    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0x00f5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.15
    });
    materials.push(wireframeMaterial);

    const edgeColor = new THREE.Color(0x00f5ff);
    const lineMaterial = new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.45 });
    materials.push(lineMaterial);

    // 6. Creating the Transformer Model group
    const transformerGroup = new THREE.Group();

    // Main tank body
    const tankGeo = new THREE.BoxGeometry(2.4, 2.4, 2.4);
    geometries.push(tankGeo);
    const tankMesh = new THREE.Mesh(tankGeo, wireframeMaterial);
    tankMesh.position.y = 1.2;
    transformerGroup.add(tankMesh);

    // Add solid outline edge lines to the main body to look clean
    const edges = new THREE.EdgesGeometry(tankGeo);
    geometries.push(edges);
    const lineSegments = new THREE.LineSegments(edges, lineMaterial);
    lineSegments.position.y = 1.2;
    transformerGroup.add(lineSegments);

    // Radiator Cooling Fins (Stacked on both sides)
    const finGeo = new THREE.BoxGeometry(0.1, 2.0, 0.8);
    geometries.push(finGeo);
    const finPositions = [-1.35, 1.35];
    finPositions.forEach(x => {
      for (let z = -0.8; z <= 0.8; z += 0.4) {
        const fin = new THREE.Mesh(finGeo, wireframeMaterial);
        fin.position.set(x, 1.2, z);
        transformerGroup.add(fin);
        
        const finEdges = new THREE.EdgesGeometry(finGeo);
        geometries.push(finEdges);
        const finLines = new THREE.LineSegments(finEdges, lineMaterial);
        finLines.position.set(x, 1.2, z);
        transformerGroup.add(finLines);
      }
    });

    // Bushings (high voltage connector terminals)
    const bushingGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8);
    geometries.push(bushingGeo);
    const bushingPositions = [-0.6, 0, 0.6];
    bushingPositions.forEach((x) => {
      const bushing = new THREE.Mesh(bushingGeo, wireframeMaterial);
      bushing.position.set(x, 2.7, 0);
      transformerGroup.add(bushing);
      
      const bEdges = new THREE.EdgesGeometry(bushingGeo);
      geometries.push(bEdges);
      const bLines = new THREE.LineSegments(bEdges, lineMaterial);
      bLines.position.set(x, 2.7, 0);
      transformerGroup.add(bLines);

      // Terminal tip connection
      const tipGeo = new THREE.SphereGeometry(0.1, 8, 8);
      geometries.push(tipGeo);
      const tipMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.8 });
      materials.push(tipMat);
      const tip = new THREE.Mesh(tipGeo, tipMat);
      tip.position.set(x, 3.05, 0);
      transformerGroup.add(tip);
    });

    // Conservator Tank on top
    const conservatorGeo = new THREE.CylinderGeometry(0.3, 0.3, 1.4, 12);
    geometries.push(conservatorGeo);
    conservatorGeo.rotateZ(Math.PI / 2);
    const conservator = new THREE.Mesh(conservatorGeo, wireframeMaterial);
    conservator.position.set(0, 2.6, 0.6);
    transformerGroup.add(conservator);

    const cEdges = new THREE.EdgesGeometry(conservatorGeo);
    geometries.push(cEdges);
    const cLines = new THREE.LineSegments(cEdges, lineMaterial);
    cLines.position.set(0, 2.6, 0.6);
    transformerGroup.add(cLines);

    // 7. Dynamic Sensor Nodes (TEMP, GAS, OIL)
    const sensorGroup = new THREE.Group();

    // TEMP Sensor (Cyan)
    const tempNodeGeo = new THREE.SphereGeometry(0.14, 16, 16);
    geometries.push(tempNodeGeo);
    const tempNodeMat = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
    materials.push(tempNodeMat);
    const tempNode = new THREE.Mesh(tempNodeGeo, tempNodeMat);
    tempNode.position.set(-0.6, 1.6, 1.25);
    sensorGroup.add(tempNode);

    // GAS Sensor (Magenta)
    const gasNodeGeo = new THREE.SphereGeometry(0.14, 16, 16);
    geometries.push(gasNodeGeo);
    const gasNodeMat = new THREE.MeshBasicMaterial({ color: 0xff00d4 });
    materials.push(gasNodeMat);
    const gasNode = new THREE.Mesh(gasNodeGeo, gasNodeMat);
    gasNode.position.set(0.6, 0.8, 1.25);
    sensorGroup.add(gasNode);

    // OIL Sensor (Green)
    const oilNodeGeo = new THREE.SphereGeometry(0.14, 16, 16);
    geometries.push(oilNodeGeo);
    const oilNodeMat = new THREE.MeshBasicMaterial({ color: 0x00ff9d });
    materials.push(oilNodeMat);
    const oilNode = new THREE.Mesh(oilNodeGeo, oilNodeMat);
    oilNode.position.set(0, 0.4, 0);
    sensorGroup.add(oilNode);

    transformerGroup.add(sensorGroup);
    scene.add(transformerGroup);

    // 8. Bottom holographic scanner grid / concentric rings
    const ringGroup = new THREE.Group();
    const ringGeo1 = new THREE.RingGeometry(2.0, 2.05, 32);
    geometries.push(ringGeo1);
    ringGeo1.rotateX(-Math.PI / 2);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x00f5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
    materials.push(ringMat1);
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.position.y = 0.01;
    ringGroup.add(ring1);

    const ringGeo2 = new THREE.RingGeometry(1.4, 1.45, 32);
    geometries.push(ringGeo2);
    ringGeo2.rotateX(-Math.PI / 2);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x00f5ff, side: THREE.DoubleSide, transparent: true, opacity: 0.2 });
    materials.push(ringMat2);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.position.y = 0.01;
    ringGroup.add(ring2);

    scene.add(ringGroup);

    // 9. Interactive mouse handler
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

    // 10. Animation loop
    const startTime = performance.now();
    let animationFrameId;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = (performance.now() - startTime) / 1000;

      // Slow idle rotation
      transformerGroup.rotation.y = elapsedTime * 0.15;

      // Mouse parallax shift
      targetX = mouseX * 0.6;
      targetY = mouseY * 0.35;
      transformerGroup.rotation.y += (targetX - transformerGroup.rotation.y) * 0.08;
      transformerGroup.rotation.x += (targetY - transformerGroup.rotation.x) * 0.08;

      // Pulsing sensor nodes size
      const pulseScale = 1 + Math.sin(elapsedTime * 4) * 0.15;
      tempNode.scale.set(pulseScale, pulseScale, pulseScale);
      gasNode.scale.set(pulseScale, pulseScale, pulseScale);
      oilNode.scale.set(pulseScale, pulseScale, pulseScale);

      // Rotate scanner base rings in opposite directions
      ring1.rotation.z = elapsedTime * 0.1;
      ring2.rotation.z = -elapsedTime * 0.15;

      // Project nodes to 2D screen space
      if (tempNode && gasNode && oilNode && tempLabelRef.current && gasLabelRef.current && oilLabelRef.current) {
        const tempProj = new THREE.Vector3();
        const gasProj = new THREE.Vector3();
        const oilProj = new THREE.Vector3();

        tempNode.getWorldPosition(tempProj);
        gasNode.getWorldPosition(gasProj);
        oilNode.getWorldPosition(oilProj);

        tempProj.project(camera);
        gasProj.project(camera);
        oilProj.project(camera);

        const tempX = (tempProj.x * width / 2) + width / 2;
        const tempY = -(tempProj.y * height / 2) + height / 2;

        const gasX = (gasProj.x * width / 2) + width / 2;
        const gasY = -(gasProj.y * height / 2) + height / 2;

        const oilX = (oilProj.x * width / 2) + width / 2;
        const oilY = -(oilProj.y * height / 2) + height / 2;

        tempLabelRef.current.style.transform = `translate3d(${tempX}px, ${tempY}px, 0)`;
        tempLabelRef.current.style.opacity = tempProj.z > 1 ? 0 : 1;

        gasLabelRef.current.style.transform = `translate3d(${gasX}px, ${gasY}px, 0)`;
        gasLabelRef.current.style.opacity = gasProj.z > 1 ? 0 : 1;

        oilLabelRef.current.style.transform = `translate3d(${oilX}px, ${oilY}px, 0)`;
        oilLabelRef.current.style.opacity = oilProj.z > 1 ? 0 : 1;
      }

      renderer.render(scene, camera);
    };

    animate();

    // 11. Handle container resizing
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

    // 12. Cleanup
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
      
      // Dispose all registered geometries and materials to prevent leaks
      geometries.forEach(geo => geo.dispose());
      materials.forEach(mat => mat.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div className="w-full h-full min-h-[220px] relative overflow-hidden select-none">
      <div 
        ref={mountRef} 
        className="w-full h-full relative flex items-center justify-center cursor-grab active:cursor-grabbing" 
      />
      
      {/* 3D Projected HTML Overlay Labels */}
      <div 
        ref={tempLabelRef} 
        className="absolute pointer-events-none select-none font-mono tracking-wider transition-opacity duration-200" 
        style={{ left: 0, top: 0, transform: 'translate3d(0,0,0)', opacity: 0, zIndex: 20 }}
      >
        <div style={{ transform: 'translate(-50%, -170%)' }} className="flex flex-col items-center gap-0.5">
          <span className="bg-[#05070c]/85 border border-[#00f5ff]/30 text-[#00f5ff] text-[8px] font-extrabold px-1.5 py-0.5 rounded shadow-[0_0_8px_rgba(0,245,255,0.2)]">
            TEMP
          </span>
        </div>
      </div>

      <div 
        ref={gasLabelRef} 
        className="absolute pointer-events-none select-none font-mono tracking-wider transition-opacity duration-200" 
        style={{ left: 0, top: 0, transform: 'translate3d(0,0,0)', opacity: 0, zIndex: 20 }}
      >
        <div style={{ transform: 'translate(-50%, -170%)' }} className="flex flex-col items-center gap-0.5">
          <span className="bg-[#05070c]/85 border border-[#ff00d4]/30 text-[#ff00d4] text-[8px] font-extrabold px-1.5 py-0.5 rounded shadow-[0_0_8px_rgba(255,0,212,0.2)]">
            GAS
          </span>
        </div>
      </div>

      <div 
        ref={oilLabelRef} 
        className="absolute pointer-events-none select-none font-mono tracking-wider transition-opacity duration-200" 
        style={{ left: 0, top: 0, transform: 'translate3d(0,0,0)', opacity: 0, zIndex: 20 }}
      >
        <div style={{ transform: 'translate(-50%, -170%)' }} className="flex flex-col items-center gap-0.5">
          <span className="bg-[#05070c]/85 border border-[#00ff9d]/30 text-[#00ff9d] text-[8px] font-extrabold px-1.5 py-0.5 rounded shadow-[0_0_8px_rgba(0,255,157,0.2)]">
            OIL
          </span>
        </div>
      </div>
    </div>
  );
};

export default Transformer3D;
