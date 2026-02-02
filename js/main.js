import * as THREE from 'three';
import { Wheel } from './Wheel.js';
import { Arrow } from './Arrow.js';

// Konfigurasi
const EMPLOYEES = [
    'Arnin', 'Dony', 'Dedi', 'Santoso', 
    'Made', 'Bambang', 'Teddy', 'Rudi'
];

class App {
    constructor() {
        this.container = document.getElementById('game-container');
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 100);
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

        this.init();
        this.setupLights();
        this.createObjects();
        this.setupEvents();
        this.animate();
    }

    init() {
        // Setup Renderer
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.container.appendChild(this.renderer.domElement);

        // Setup Camera
        // Posisi kamera di atas, agak miring (Isometrik-like view)
        this.camera.position.set(0, 12, 8);
        this.camera.lookAt(0, 0, 0);

        // Resize handler
        window.addEventListener('resize', () => {
            this.width = window.innerWidth;
            this.height = window.innerHeight;
            this.camera.aspect = this.width / this.height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.width, this.height);
        });
    }

    setupLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(5, 10, 7);
        dirLight.castShadow = true;
        this.scene.add(dirLight);
        
        const spotLight = new THREE.SpotLight(0xffffff, 500);
        spotLight.position.set(0, 10, 0);
        spotLight.angle = Math.PI / 6;
        spotLight.penumbra = 1;
        this.scene.add(spotLight);
    }

    createObjects() {
        // Buat Panah Penunjuk
        this.arrow = new Arrow();
        this.scene.add(this.arrow.mesh);

        // Buat Roda
        this.wheel = new Wheel(EMPLOYEES, (winner) => {
            this.showWinner(winner);
        });
        this.scene.add(this.wheel.group);
        
        // Posisikan roda di tengah (0,0,0) atau sedikit turun jika perlu
        this.wheel.group.position.y = 0;
    }

    setupEvents() {
        const btnSpin = document.getElementById('btn-spin');
        const btnClose = document.getElementById('btn-close');
        const modal = document.getElementById('winner-modal');

        btnSpin.addEventListener('click', () => {
            if (!this.wheel.isSpinning) {
                this.wheel.spin();
                btnSpin.disabled = true;
                btnSpin.innerText = "Sedang Berputar...";
            }
        });

        btnClose.addEventListener('click', () => {
            modal.classList.add('hidden');
            btnSpin.disabled = false;
            btnSpin.innerText = "PUTAR RODA!";
        });
    }

    showWinner(name) {
        const modal = document.getElementById('winner-modal');
        const winnerText = document.getElementById('winner-name');
        
        winnerText.innerText = name;
        
        // Sedikit delay agar user melihat roda berhenti dulu
        setTimeout(() => {
            modal.classList.remove('hidden');
            console.log("Pemenang: " + name);
        }, 500);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        if (this.wheel) {
            this.wheel.update();
        }

        // Sedikit animasi 'hover' pada panah agar hidup
        if (this.arrow) {
            this.arrow.mesh.position.y = 3.5 + Math.sin(Date.now() * 0.005) * 0.1;
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Jalankan aplikasi
new App();
