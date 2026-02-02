import * as THREE from 'three';

export class Wheel {
    constructor(names, onFinished) {
        this.names = names;
        this.onFinished = onFinished;
        this.segments = names.length;
        this.anglePerSegment = (Math.PI * 2) / this.segments;
        
        // State
        this.isSpinning = false;
        this.velocity = 0;
        this.friction = 0.985; // Faktor perlambatan
        this.minVelocity = 0.002;
        
        // Group untuk menampung mesh
        this.group = new THREE.Group();
        
        this.init();
    }

    init() {
        // 1. Buat Tekstur menggunakan Canvas
        const texture = this.createCanvasTexture();
        
        // 2. Buat Geometri Roda (Silinder pipih)
        const geometry = new THREE.CylinderGeometry(3, 3, 0.5, 32);
        
        // Material
        // Index 1 adalah sisi 'atas' silinder (yang akan jadi muka roda)
        const materials = [
            new THREE.MeshStandardMaterial({ color: 0x222222 }), // Sisi samping
            new THREE.MeshStandardMaterial({ map: texture }),    // Muka atas (Roda)
            new THREE.MeshStandardMaterial({ color: 0x222222 })  // Bawah
        ];

        this.mesh = new THREE.Mesh(geometry, materials);
        // this.mesh.rotation.x default 0, jadi roda tidur horizontal (menghadap atas)
        
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;

        // Tambahkan poros tengah
        const hubGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.6, 16);
        const hubMat = new THREE.MeshStandardMaterial({ color: 0xFFD700 });
        const hub = new THREE.Mesh(hubGeo, hubMat);
        // Hub tidak perlu dirotasi, default berdiri tegak (sumbu Y)

        
        this.group.add(this.mesh);
        this.group.add(hub);
    }

    createCanvasTexture() {
        const size = 1024; 
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const centerX = size / 2;
        const centerY = size / 2;
        const radius = size / 2;

        const colors = [
            '#F72585', // Pink
            '#7209B7', // Purple
            '#3A0CA3', // Dark Blue
            '#4361EE', // Blue
            '#4CC9F0', // Light Blue
            '#FFD60A', // Yellow
            '#FF9E00', // Orange
            '#FB5607'  // Red Orange
        ];

        ctx.clearRect(0, 0, size, size);

        this.names.forEach((name, i) => {
            const startAngle = i * this.anglePerSegment;
            const endAngle = (i + 1) * this.anglePerSegment;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.closePath();
            
            ctx.fillStyle = colors[i % colors.length];
            ctx.fill();
            ctx.stroke();

            // Gambar Teks
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(startAngle + this.anglePerSegment / 2);
            ctx.textAlign = "right";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "white";
            ctx.font = "bold 60px Arial";
            ctx.fillText(name, radius - 50, 0);
            ctx.restore();
        });

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace; 
        return texture;
    }

    spin() {
        if (this.isSpinning) return;
        
        this.isSpinning = true;
        this.velocity = 0.3 + Math.random() * 0.3;
    }

    update() {
        if (!this.isSpinning) return;

        this.mesh.rotation.y -= this.velocity;
        this.velocity *= this.friction;

        if (this.velocity < this.minVelocity) {
            this.velocity = 0;
            this.isSpinning = false;
            this.determineWinner();
        }
    }

    determineWinner() {
        const rotation = this.mesh.rotation.y;
        
        // Analisis Logika Baru (Berdasarkan Sistem Koordinat Three.js & Canvas):
        // 1. Koordinat Canvas: Sudut 0 = Jam 3 (Kanan), Index 0 ada di 0-45 derajat.
        // 2. Koordinat Three.js: Saat Rotasi 0, Sumbu X+ (Kanan) sesuai dengan Sudut 0 Canvas.
        // 3. Pointer Arrow: Posisi (0, 1, 3.5) ada di Sumbu Z+ (Depan/Bawah/Jam 6).
        //    Dalam lingkaran trigonometri standar (CCW dari X+), Z+ adalah sudut PI/2 (90 derajat).
        // 4. Hubungan Rotasi:
        //    Saat Roda diam (Rotasi 0), Pointer (90 derajat) menunjuk ke area tekstur 90 derajat.
        //    Area 90 derajat adalah Index 2 (karena 2 * 45 = 90).
        //    Jadi Rumus harus menghasilkan sudut 90 saat rotasi 0.
        //    HitAngle = 0 + C -> C = PI/2.
        // 5. Arah Gerakan:
        //    Roda berputar CW (rotation.y negatif).
        //    Artinya tekstur visual bergerak ke kanan (searah jarum jam).
        //    Pointer diam. Maka relatif terhadap tekstur, Pointer bergerak ke kiri (mundur).
        //    Urutan index yang melewati pointer: 2 -> 1 -> 0 -> 7 -> 6...
        //    Ini berarti HitAngle harus BERKURANG saat rotasi makin negatif? 
        //    Tunggu.
        //    Jika Index 2 (90) ada di pointer. Putar CW (R negatif).
        //    Index 1 (45) akan mendekati pointer.
        //    Jadi HitAngle harus mengecil (dari 90 ke 45).
        //    Karena R makin negatif, maka Rumus: HitAngle = R + PI/2
        //    Cek: R = -45 (Index 1 di pointer). HitAngle = -45 + 90 = 45. (Index 1). BENAR.
        
        let hitAngle = (rotation + Math.PI / 2) % (Math.PI * 2);
        
        // Normalisasi modulo negatif di JS
        if (hitAngle < 0) {
            hitAngle += Math.PI * 2;
        }
        
        let winningIndex = Math.floor(hitAngle / this.anglePerSegment);
        winningIndex = winningIndex % this.names.length;
        
        const winner = this.names[winningIndex];
        
        console.log(`Rotasi: ${rotation.toFixed(2)}, HitAngle: ${hitAngle.toFixed(2)}, Index: ${winningIndex}, Pemenang: ${winner}`);
        
        if (this.onFinished) {
            this.onFinished(winner);
        }
    }
}
