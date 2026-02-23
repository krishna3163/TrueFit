"use client";

import { useEffect, useRef, useMemo } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Measurement } from "./MeasurementDashboard";

interface AvatarViewProps {
    measurements?: Measurement[];
    gender?: "Male" | "Female" | "Other";
    style?: "mannequin" | "minimal" | "stylized";
    clothingImage?: string;
    fitPreference?: "Slim" | "Regular" | "Relaxed";
}

export default function AvatarView({
    measurements = [],
    gender = "Male",
    style = "minimal",
    clothingImage,
    fitPreference = "Regular"
}: AvatarViewProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const frameIdRef = useRef<number | null>(null);

    // Get measurement value helper
    const getVal = (label: string, fallback: number) => {
        const m = measurements.find(m => m.label.toLowerCase().includes(label.toLowerCase()));
        return m ? parseFloat(m.value) : fallback;
    };

    const params = useMemo(() => {
        const chestValue = getVal("Chest", 95);
        const waistValue = getVal("Waist", 80);
        const hipsValue = getVal("Hips", 95);
        const shoulderValue = getVal("Shoulder", 45);
        const heightValue = getVal("Height", 175);

        const realScale = heightValue / 175;

        // Convert circumference to radius for Three.js geometry
        // r = circumference / (2 * PI)
        // We add a small factor to account for the humanoid vs cylinder shape
        const chestRadius = (chestValue / (2 * Math.PI)) / 100;
        const waistRadius = (waistValue / (2 * Math.PI)) / 100;
        const hipsRadius = (hipsValue / (2 * Math.PI)) / 100;
        const shoulderWidth = (shoulderValue / 100);

        return {
            chestRadius,
            waistRadius,
            hipsRadius,
            shoulderWidth,
            height: heightValue / 100,
            scale: realScale
        };
    }, [measurements]);

    useEffect(() => {
        if (!containerRef.current) return;

        // Cleanup
        if (rendererRef.current) {
            containerRef.current.innerHTML = "";
            rendererRef.current.dispose();
        }

        const scene = new THREE.Scene();
        scene.background = null;

        const camera = new THREE.PerspectiveCamera(45, containerRef.current.clientWidth / containerRef.current.clientHeight, 0.1, 1000);
        camera.position.set(3, 2, 6);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
        // Premium shadows and lighting
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        containerRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // --- PREMIUM LIGHTING (Three-Point Setup) ---
        // Ambient for general visibility
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        scene.add(ambientLight);

        // Key Light (Main light from front-right)
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
        keyLight.position.set(5, 5, 5);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        scene.add(keyLight);

        // Fill Light (Soften shadows from left)
        const fillLight = new THREE.DirectionalLight(0x0ea5e9, 0.6);
        fillLight.position.set(-5, 2, 2);
        scene.add(fillLight);

        // Rim Light (Highlight from back)
        const rimLight = new THREE.DirectionalLight(0xffffff, 0.8);
        rimLight.position.set(0, 5, -5);
        scene.add(rimLight);

        // --- PLATFORM ---
        const platformGeo = new THREE.CylinderGeometry(1.5, 1.6, 0.05, 64);
        const platformMat = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            roughness: 0.2,
            metalness: 0.8,
            envMapIntensity: 1
        });
        const platform = new THREE.Mesh(platformGeo, platformMat);
        platform.position.y = -0.025;
        platform.receiveShadow = true;
        scene.add(platform);

        // --- BODY GROUP ---
        const bodyGroup = new THREE.Group();

        const material = style === "mannequin"
            ? new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.1 })
            : style === "stylized"
                ? new THREE.MeshPhongMaterial({ color: 0x0ea5e9, wireframe: true, transparent: true, opacity: 0.6 })
                : new THREE.MeshStandardMaterial({
                    color: 0x94a3b8,
                    roughness: 0.5,
                    metalness: 0.2
                });

        // 1. Torso
        const torsoHeight = 0.85 * params.scale;
        const torsoGeo = new THREE.CapsuleGeometry(params.chestRadius, torsoHeight, 8, 32);
        const torso = new THREE.Mesh(torsoGeo, material);
        torso.position.y = 1.0 + (torsoHeight / 2);
        torso.castShadow = true;
        bodyGroup.add(torso);

        // 2. Head
        const headGeo = new THREE.SphereGeometry(0.12, 32, 32);
        const head = new THREE.Mesh(headGeo, material);
        head.position.y = torso.position.y + (torsoHeight / 2) + 0.15;
        head.castShadow = true;
        bodyGroup.add(head);

        // 3. Arms
        const armLength = 0.65 * params.scale;
        const armGeo = new THREE.CapsuleGeometry(0.045, armLength, 4, 12);

        const leftArm = new THREE.Mesh(armGeo, material);
        leftArm.position.set(-(params.chestRadius + 0.08), torso.position.y + 0.1, 0);
        leftArm.rotation.z = Math.PI / 10;
        leftArm.castShadow = true;
        bodyGroup.add(leftArm);

        const rightArm = new THREE.Mesh(armGeo, material);
        rightArm.position.set((params.chestRadius + 0.08), torso.position.y + 0.1, 0);
        rightArm.rotation.z = -Math.PI / 10;
        rightArm.castShadow = true;
        bodyGroup.add(rightArm);

        // 4. Legs
        const legHeight = 1.0 * params.scale;
        const legGeo = new THREE.CapsuleGeometry(0.06, legHeight, 4, 16);

        const leftLeg = new THREE.Mesh(legGeo, material);
        leftLeg.position.set(-0.12, legHeight / 2, 0);
        leftLeg.castShadow = true;
        bodyGroup.add(leftLeg);

        const rightLeg = new THREE.Mesh(legGeo, material);
        rightLeg.position.set(0.12, legHeight / 2, 0);
        rightLeg.castShadow = true;
        bodyGroup.add(rightLeg);

        scene.add(bodyGroup);

        // --- CONTROLS ---
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.enableZoom = true;
        controls.target.set(0, params.height * 0.6, 0);
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.5;
        controls.maxDistance = 10;
        controls.minDistance = 2;

        const animate = () => {
            frameIdRef.current = requestAnimationFrame(animate);
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        const handleResize = () => {
            if (!containerRef.current) return;
            camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
        };
        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            if (frameIdRef.current) cancelAnimationFrame(frameIdRef.current);
            renderer.dispose();
        };
    }, [params, style, clothingImage, fitPreference]);

    return (
        <div
            ref={containerRef}
            className="w-full h-full cursor-move"
        />
    );
}
