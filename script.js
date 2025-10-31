// Elite Gaming Headphones - 3D Product Page
class HeadphoneShowcase {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.headphoneModel = null;
        this.loader = null;
        this.isModelLoaded = false;
        
        // Position tracking
        this.currentPosition = { x: 0, y: 0 };
        this.targetPosition = { x: 0, y: 0 };
        
        // Section positions - alternating left/right
        this.sectionPositions = [
            { x: 3, y: 0 },     // Section 1: Model on right, card on left
            { x: -3, y: 0 },    // Section 2: Model on left, card on right
            { x: 3, y: 0 },     // Section 3: Model on right, card on left
            { x: -3, y: 0 },    // Section 4: Model on left, card on right
            { x: 0, y: 0 }      // CTA: Model centered
        ];
        
        this.init();
    }
    
    init() {
        this.setupThreeJS();
        this.loadModel();
        this.setupEventListeners();
        this.animate();
        this.handleScroll(); // Initial call
    }
    
    setupThreeJS() {
        // Scene
        this.scene = new THREE.Scene();
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 8;
        
        // Renderer
        const canvas = document.getElementById('three-canvas');
        this.renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        this.scene.add(ambientLight);
        
        const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
        mainLight.position.set(5, 10, 5);
        mainLight.castShadow = true;
        this.scene.add(mainLight);
        
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
        fillLight.position.set(-5, 5, -5);
        this.scene.add(fillLight);
        
        // Red accent light for headphones
        const accentLight = new THREE.PointLight(0xff0000, 0.6, 20);
        accentLight.position.set(0, 3, 3);
        this.scene.add(accentLight);
        
        // Rim light
        const rimLight = new THREE.DirectionalLight(0x4444ff, 0.3);
        rimLight.position.set(0, 0, -5);
        this.scene.add(rimLight);
    }
    
    loadModel() {
        this.loader = new THREE.GLTFLoader();
        
        // Loading indicator
        console.log('Loading 3D model...');
        
        this.loader.load(
            'gaming_headphone.glb',
            (gltf) => {
                this.headphoneModel = gltf.scene;
                
                // Center the model
                const box = new THREE.Box3().setFromObject(this.headphoneModel);
                const center = box.getCenter(new THREE.Vector3());
                this.headphoneModel.position.sub(center);
                
                // Scale
                this.headphoneModel.scale.set(12, 12, 12);
                
                // Enable shadows and enhance materials
                this.headphoneModel.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                        
                        if (child.material) {
                            child.material.metalness = 0.8;
                            child.material.roughness = 0.2;
                        }
                    }
                });
                
                this.scene.add(this.headphoneModel);
                this.isModelLoaded = true;
                
                console.log('3D model loaded successfully');
            },
            (progress) => {
                const percent = (progress.loaded / progress.total * 100).toFixed(0);
                console.log(`Loading: ${percent}%`);
            },
            (error) => {
                console.error('Error loading model:', error);
            }
        );
    }
    
    setupEventListeners() {
        // Scroll event
        window.addEventListener('scroll', () => this.handleScroll());
        
        // Resize event
        window.addEventListener('resize', () => this.handleResize());
        
        // Intersection Observer for feature cards
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            },
            {
                threshold: 0.2,
                rootMargin: '0px'
            }
        );
        
        // Observe all feature cards
        document.querySelectorAll('.feature-card').forEach(card => {
            observer.observe(card);
        });
    }
    
    handleScroll() {
        const scrollTop = window.pageYOffset;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight - windowHeight;
        
        // Calculate scroll progress (0 to 1)
        const scrollProgress = Math.min(scrollTop / documentHeight, 1);
        
        // Determine current section
        const heroHeight = document.getElementById('hero').offsetHeight;
        const scrollAfterHero = Math.max(0, scrollTop - heroHeight);
        
        const sections = [
            document.getElementById('section-1'),
            document.getElementById('section-2'),
            document.getElementById('section-3'),
            document.getElementById('section-4'),
            document.getElementById('cta-section')
        ];
        
        let currentSection = 0;
        let minDistance = Infinity;
        
        sections.forEach((section, index) => {
            if (section) {
                const rect = section.getBoundingClientRect();
                const sectionCenter = rect.top + rect.height / 2;
                const viewportCenter = windowHeight / 2;
                const distance = Math.abs(sectionCenter - viewportCenter);
                
                if (distance < minDistance) {
                    minDistance = distance;
                    currentSection = index;
                }
            }
        });
        
        // Update target position based on current section
        if (this.sectionPositions[currentSection]) {
            this.targetPosition.x = this.sectionPositions[currentSection].x;
            this.targetPosition.y = this.sectionPositions[currentSection].y;
        }
        
        // Apply rotation based on scroll
        if (this.headphoneModel) {
            // Continuous Y-axis rotation
            const rotationY = scrollProgress * Math.PI * 3;
            this.headphoneModel.rotation.y = rotationY;
            
            // Subtle X-axis tilt
            this.headphoneModel.rotation.x = Math.sin(Date.now() * 0.0005) * 0.05;
            
            // Gentle floating animation
            const floatY = Math.sin(Date.now() * 0.001) * 0.1;
            this.currentPosition.y = this.targetPosition.y + floatY;
        }
    }
    
    handleResize() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        
        // Update camera
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        
        // Update renderer
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        if (this.isModelLoaded && this.headphoneModel) {
            // Smooth position interpolation
            const lerpFactor = 0.05;
            this.currentPosition.x += (this.targetPosition.x - this.currentPosition.x) * lerpFactor;
            
            // Apply position
            this.headphoneModel.position.x = this.currentPosition.x;
            this.headphoneModel.position.y = this.currentPosition.y;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new HeadphoneShowcase();
    console.log('Elite Gaming Headphones showcase initialized');
});

// Handle visibility change for performance
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        console.log('Page hidden - conserving resources');
    } else {
        console.log('Page visible - resuming animations');
    }
});
