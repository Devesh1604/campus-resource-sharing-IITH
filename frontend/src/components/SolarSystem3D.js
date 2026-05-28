import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function SolarSystem3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Setup Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050b1a);
    
    // Setup Camera
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 4, 14);
    camera.lookAt(0, 0, 0);
    
    // Setup Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    
    // ========== STARS ==========
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 2000;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 800;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 500;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 300 - 100;
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.25 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
    
    // ========== SUN ==========
    const sunGeometry = new THREE.SphereGeometry(1.3, 64, 64);
    const sunMaterial = new THREE.MeshStandardMaterial({
      color: 0xff6600,
      emissive: 0xff4400,
      emissiveIntensity: 0.7
    });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);
    
    // Sun glow
    const sunGlowGeometry = new THREE.SphereGeometry(1.6, 32, 32);
    const sunGlowMaterial = new THREE.MeshBasicMaterial({
      color: 0xff8844,
      transparent: true,
      opacity: 0.15
    });
    const sunGlow = new THREE.Mesh(sunGlowGeometry, sunGlowMaterial);
    scene.add(sunGlow);
    
    // ========== PLANETS ==========
    const planetsData = [
      { name: 'Mercury', radius: 0.12, distance: 2.2, color: 0xcdb891, speed: 0.025 },
      { name: 'Venus', radius: 0.14, distance: 2.9, color: 0xe6c87a, speed: 0.018 },
      { name: 'Earth', radius: 0.16, distance: 3.6, color: 0x4a90e2, speed: 0.015 },
      { name: 'Mars', radius: 0.14, distance: 4.3, color: 0xe85a2b, speed: 0.012 },
      { name: 'Jupiter', radius: 0.34, distance: 5.4, color: 0xd8a27a, speed: 0.008 },
      { name: 'Saturn', radius: 0.30, distance: 6.5, color: 0xf0d89a, speed: 0.007 },
      { name: 'Uranus', radius: 0.25, distance: 7.6, color: 0xb0e0e6, speed: 0.006 },
      { name: 'Neptune', radius: 0.24, distance: 8.7, color: 0x4169e1, speed: 0.005 }
    ];
    
    const planets = [];
    
    planetsData.forEach((data) => {
      // Planet mesh
      const geometry = new THREE.SphereGeometry(data.radius, 64, 64);
      const material = new THREE.MeshStandardMaterial({ color: data.color });
      const planet = new THREE.Mesh(geometry, material);
      scene.add(planet);
      
      // Orbit line
      const orbitPoints = [];
      const segments = 128;
      for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        const x = Math.cos(angle) * data.distance;
        const z = Math.sin(angle) * data.distance;
        orbitPoints.push(new THREE.Vector3(x, 0, z));
      }
      const orbitGeometry = new THREE.BufferGeometry().setFromPoints(orbitPoints);
      const orbitMaterial = new THREE.LineBasicMaterial({ color: 0x88aaff, transparent: true, opacity: 0.2 });
      const orbit = new THREE.LineLoop(orbitGeometry, orbitMaterial);
      scene.add(orbit);
      
      planets.push({
        mesh: planet,
        distance: data.distance,
        speed: data.speed,
        angle: Math.random() * Math.PI * 2
      });
      
      // Add ring for Saturn
      if (data.name === 'Saturn') {
        const ringGeometry = new THREE.TorusGeometry(data.radius * 1.4, 0.08, 32, 100);
        const ringMaterial = new THREE.MeshStandardMaterial({ color: 0xc2b280 });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2.2;
        planet.add(ring);
      }
    });
    
    // ========== LIGHTING ==========
    const ambientLight = new THREE.AmbientLight(0x222222);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0xffaa66, 1.2);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    const fillLight = new THREE.DirectionalLight(0x6688cc, 0.4);
    fillLight.position.set(5, 10, 7);
    scene.add(fillLight);
    
    // ========== ANIMATION ==========
    let time = 0;
    
    function animate() {
      requestAnimationFrame(animate);
      time += 0.016;
      
      // Update planet positions
      planets.forEach(planet => {
        planet.angle += planet.speed;
        planet.mesh.position.x = Math.cos(planet.angle) * planet.distance;
        planet.mesh.position.z = Math.sin(planet.angle) * planet.distance;
        planet.mesh.rotation.y += 0.01;
      });
      
      // Rotate stars
      stars.rotation.y += 0.0003;
      
      // Sun pulsing
      const scale = 1 + Math.sin(time * 3) * 0.02;
      sun.scale.set(scale, scale, scale);
      sunGlow.scale.set(scale * 1.1, scale * 1.1, scale * 1.1);
      
      // Gentle camera movement
      camera.position.x = Math.sin(time * 0.03) * 0.3;
      camera.position.y = 4 + Math.sin(time * 0.02) * 0.1;
      camera.lookAt(0, 0, 0);
      
      renderer.render(scene, camera);
    }
    
    animate();
    
    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);
  
  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
        background: '#050b1a'
      }}
    />
  );
}

export default SolarSystem3D;