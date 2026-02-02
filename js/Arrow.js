import * as THREE from 'three';

export class Arrow {
    constructor() {
        this.mesh = this.createMesh();
    }

    createMesh() {
        // Membuat bentuk Cone (Kerucut) terbalik sebagai penunjuk
        const geometry = new THREE.ConeGeometry(0.5, 1.5, 32);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0xEEEEEE, // Warna Silver/Putih
            metalness: 0.8,
            roughness: 0.2
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        
        // Rotasi agar menunjuk ke arah roda (Z negatif)
        // Default Cone menunjuk ke Y+ (atas).
        // Kita putar sumbu X -90 derajat agar menunjuk ke Z-, atau putar X 90 agar menunjuk Z+?
        // Kita ingin menunjuk ke pusat roda (0,0,0) dari posisi Z positif.
        // Posisi Arrow di Z=3.5 (radius roda 3 + margin).
        // Arrow harus menunjuk ke Z negatif.
        // Default Cone 'pucuk' di Y+. Rotate X -PI/2 membuat pucuk di Z-.
        mesh.rotation.x = -Math.PI / 2;
        
        mesh.position.set(0, 1.0, 3.5); // X=0, Y=1 (sedikit di atas permukaan roda), Z=3.5 (di pinggir)


        // Tambahkan bayangan
        mesh.castShadow = true;

        return mesh;
    }
}
