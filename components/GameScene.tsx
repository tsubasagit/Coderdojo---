import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Environment, ContactShadows, Text, Plane } from '@react-three/drei';
import * as THREE from 'three';
import { GameState, PitchResult } from '../types';

// --- Constants ---
const GRAVITY = 9.8;
const MOUND_Z = -12; 
const PLATE_Z = 0;
const BALL_SPEED_BASE = 15; // Slower for easier tracking (was 20)

// --- Materials ---
const skinMaterial = new THREE.MeshStandardMaterial({ color: '#ffdbac' });

// --- Components ---

const RetroStadium = () => {
  return (
    <group>
      {/* Retro Green Grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -20]} receiveShadow>
        <planeGeometry args={[100, 120]} />
        <meshStandardMaterial color="#2e8b57" roughness={0.8} />
      </mesh>
      
      {/* Dark Retro Dirt Diamond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -5]} receiveShadow>
        <planeGeometry args={[12, 14]} />
        <meshStandardMaterial color="#8b4513" roughness={1} />
      </mesh>

      {/* Mound */}
      <group position={[0, 0, MOUND_Z]}>
          <mesh position={[0, 0.1, 0]} receiveShadow>
             <cylinderGeometry args={[2, 2.5, 0.2, 16]} />
             <meshStandardMaterial color="#8b4513" />
          </mesh>
          <mesh position={[0, 0.21, 0]} rotation={[-Math.PI/2, 0, 0]}>
             <planeGeometry args={[0.8, 0.2]} />
             <meshStandardMaterial color="white" />
          </mesh>
      </group>

      {/* Home Plate Area */}
      <mesh position={[0, 0.01, PLATE_Z]} rotation={[-Math.PI / 2, 0, Math.PI]}>
        <planeGeometry args={[0.7, 0.7]} />
        <meshStandardMaterial color="white" />
      </mesh>

      {/* Batter's Box Lines */}
      <group position={[0, 0.02, 0]}>
        <mesh position={[-1.2, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 1.0, 4, 1, Math.PI/4]} />
            <meshStandardMaterial color="white" />
        </mesh>
        <mesh position={[1.2, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 1.0, 4, 1, Math.PI/4]} />
            <meshStandardMaterial color="white" />
        </mesh>
      </group>

      {/* Simple Fence */}
      <group position={[0, 0, -45]}>
        <mesh position={[0, 2, 0]}>
           <boxGeometry args={[60, 4, 1]} />
           <meshStandardMaterial color="#006400" />
        </mesh>
      </group>
    </group>
  );
};

const ChibiHead = ({ color = "#ffdbac", capColor = "#1e40af", helmet = false }) => (
    <group position={[0, 0.7, 0]}>
        {/* Face */}
        <mesh position={[0, 0, 0]} castShadow material={skinMaterial}>
            <boxGeometry args={[0.45, 0.45, 0.45]} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.12, 0.05, 0.23]}>
            <planeGeometry args={[0.08, 0.08]} />
            <meshBasicMaterial color="black" />
        </mesh>
        <mesh position={[0.12, 0.05, 0.23]}>
            <planeGeometry args={[0.08, 0.08]} />
            <meshBasicMaterial color="black" />
        </mesh>
        {/* Cap/Helmet */}
        {helmet ? (
            <group>
                <mesh position={[0, 0.15, -0.05]} castShadow>
                    <boxGeometry args={[0.5, 0.35, 0.5]} />
                    <meshStandardMaterial color={capColor} />
                </mesh>
                <mesh position={[0, 0.15, 0.25]} rotation={[0.2, 0, 0]} castShadow>
                     <boxGeometry args={[0.5, 0.05, 0.2]} />
                     <meshStandardMaterial color={capColor} />
                </mesh>
                 <mesh position={[-0.24, 0, 0.05]} castShadow>
                    <boxGeometry args={[0.05, 0.25, 0.3]} />
                    <meshStandardMaterial color={capColor} />
                </mesh>
            </group>
        ) : (
            <group>
                <mesh position={[0, 0.23, 0]} castShadow>
                    <boxGeometry args={[0.46, 0.15, 0.46]} />
                    <meshStandardMaterial color={capColor} />
                </mesh>
                <mesh position={[0, 0.2, 0.25]} castShadow>
                    <boxGeometry args={[0.46, 0.05, 0.2]} />
                    <meshStandardMaterial color={capColor} />
                </mesh>
            </group>
        )}
    </group>
);

const VoxelPitcher = ({ isPitching }: { isPitching: boolean }) => {
  const group = useRef<THREE.Group>(null);
  const timer = useRef(0);
  const body = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!group.current || !body.current) return;

    if (isPitching) {
        timer.current += delta * 6;
        if (timer.current < 2) {
             group.current.position.y = Math.sin(timer.current * 2) * 0.1;
             body.current.rotation.y = -0.5 * Math.sin(timer.current);
             body.current.rotation.z = 0.2 * Math.sin(timer.current);
        } else if (timer.current < 3) {
             const t = timer.current - 2;
             body.current.rotation.y = THREE.MathUtils.lerp(-0.5, 0.5, t);
             body.current.rotation.z = THREE.MathUtils.lerp(0.2, -0.5, t);
             group.current.position.z = MOUND_Z + t * 2;
        }
    } else {
        timer.current = 0;
        group.current.position.set(0, 0, MOUND_Z);
        body.current.rotation.set(0, Math.PI, 0); 
    }
  });

  return (
    <group ref={group} position={[0, 0, MOUND_Z]}>
       <group ref={body} position={[0, 0.5, 0]}>
           <mesh position={[0, 0, 0]} castShadow>
               <boxGeometry args={[0.4, 0.5, 0.3]} />
               <meshStandardMaterial color="#1e40af" />
           </mesh>
           <ChibiHead capColor="#1e40af" />
           <mesh position={[-0.3, 0.1, 0]} castShadow>
               <boxGeometry args={[0.2, 0.4, 0.2]} />
               <meshStandardMaterial color="#1e40af" />
           </mesh>
           <mesh position={[0.3, 0.1, 0]} castShadow>
               <boxGeometry args={[0.2, 0.4, 0.2]} />
               <meshStandardMaterial color="#1e40af" />
           </mesh>
           <mesh position={[0.3, -0.2, 0.1]} castShadow>
               <boxGeometry args={[0.25, 0.25, 0.25]} />
               <meshStandardMaterial color="#8B4513" />
           </mesh>
       </group>
       <mesh position={[-0.15, 0.25, 0]}>
           <boxGeometry args={[0.15, 0.5, 0.2]} />
           <meshStandardMaterial color="white" />
       </mesh>
       <mesh position={[0.15, 0.25, 0]}>
           <boxGeometry args={[0.15, 0.5, 0.2]} />
           <meshStandardMaterial color="white" />
       </mesh>
    </group>
  );
};

const VoxelBatter = ({ isSwinging }: { isSwinging: boolean }) => {
  const group = useRef<THREE.Group>(null);
  const upperBody = useRef<THREE.Group>(null);
  const batGroup = useRef<THREE.Group>(null);
  const swingState = useRef<'IDLE' | 'SWINGING' | 'RECOVERY'>('IDLE');
  const swingT = useRef(0);

  // Stance Angles for Right Handed Batter
  const STANCE_ROT = -2.0; // Facing Catcher/Plate (Coiled)
  const FOLLOW_ROT = 2.5;  // Facing 3rd Base (Uncoiled)

  useFrame((state, delta) => {
    if (!upperBody.current || !batGroup.current) return;

    if (isSwinging && swingState.current === 'IDLE') {
      swingState.current = 'SWINGING';
      swingT.current = 0;
    }

    if (swingState.current === 'SWINGING') {
      swingT.current += delta * 7; // Fast snap

      if (swingT.current >= 1) {
        swingT.current = 1;
        if (!isSwinging) swingState.current = 'RECOVERY';
      }

      const t = swingT.current;
      
      // COUNTER-CLOCKWISE SWING (Right Handed)
      const rotationY = THREE.MathUtils.lerp(STANCE_ROT, FOLLOW_ROT, t);
      upperBody.current.rotation.y = rotationY;
      
      // Level Swing Logic: Snap bat to horizontal
      // t=0 (Stance): PI/4
      // t=small (Impact): PI/2
      let batRot = Math.PI / 4;
      if (t < 0.2) {
          // Quickly drop to slot
          batRot = THREE.MathUtils.lerp(Math.PI/4, Math.PI/2, t * 5);
      } else {
          // Keep horizontal through zone
          batRot = Math.PI / 2;
      }
      batGroup.current.rotation.z = batRot;
      
      // Lean into swing
      const lean = Math.sin(t * Math.PI) * -0.2;
      upperBody.current.rotation.z = lean;

    } else if (swingState.current === 'RECOVERY') {
       const t = delta * 5;
       // Return to stance
       upperBody.current.rotation.y = THREE.MathUtils.lerp(upperBody.current.rotation.y, STANCE_ROT, t);
       upperBody.current.rotation.z = THREE.MathUtils.lerp(upperBody.current.rotation.z, 0, t);
       batGroup.current.rotation.z = THREE.MathUtils.lerp(batGroup.current.rotation.z, Math.PI/4, t);
       
       if (Math.abs(upperBody.current.rotation.y - STANCE_ROT) < 0.1) {
           swingState.current = 'IDLE';
       }
    } else {
        // IDLE Stance
        swingState.current = 'IDLE';
        swingT.current = 0;
        const t = state.clock.elapsedTime;
        
        // Breathing
        upperBody.current.position.y = 0.55 + Math.sin(t * 3) * 0.01;
        upperBody.current.rotation.y = STANCE_ROT;
        upperBody.current.rotation.z = 0;

        // Bat Waggle (subtle)
        batGroup.current.rotation.z = (Math.PI / 4) + Math.sin(t * 6) * 0.05;
        batGroup.current.rotation.x = Math.sin(t * 4) * 0.05;
    }
  });

  return (
    <group ref={group} position={[-0.8, 0, 0]}>
       {/* Legs (Static, planted) */}
       <mesh position={[-0.15, 0.25, 0]}>
           <boxGeometry args={[0.2, 0.5, 0.2]} />
           <meshStandardMaterial color="white" />
       </mesh>
       <mesh position={[0.15, 0.25, 0]}>
           <boxGeometry args={[0.2, 0.5, 0.2]} />
           <meshStandardMaterial color="white" />
       </mesh>

       {/* Upper Body (Rotates) */}
       <group ref={upperBody} position={[0, 0.55, 0]}>
           {/* Torso */}
           <mesh position={[0, 0, 0]}>
               <boxGeometry args={[0.45, 0.55, 0.35]} />
               <meshStandardMaterial color="#ef4444" />
           </mesh>
           
           {/* Head - Rotated to look at pitcher over left shoulder */}
           <group position={[0, 0, 0]} rotation={[0, 1.5, 0]}> 
               <ChibiHead capColor="#ef4444" helmet={true} />
           </group>

           {/* Arms */}
           <mesh position={[-0.25, -0.1, 0.2]}>
               <boxGeometry args={[0.15, 0.4, 0.15]} />
               <meshStandardMaterial color="#ffdbac" />
           </mesh>
           <mesh position={[0.25, -0.1, 0.2]}>
                <boxGeometry args={[0.15, 0.4, 0.15]} />
                <meshStandardMaterial color="#ffdbac" />
           </mesh>

           {/* Bat Group */}
           {/* Initial Rotation PI/4 is vertical-ish. 0,0,0.3 is offset from chest */}
           <group ref={batGroup} position={[0, 0, 0.3]} rotation={[0, 0, Math.PI/4]}>
                <mesh position={[0, 0.4, 0]} castShadow>
                    <cylinderGeometry args={[0.07, 0.05, 1.6, 8]} />
                    <meshStandardMaterial color="#d4a373" />
                </mesh>
           </group>
       </group>
    </group>
  );
};

interface BallProps {
  gameState: GameState;
  onHit: (result: PitchResult, position: THREE.Vector3) => void;
  onMiss: () => void;
  swingTrigger: number;
}

const Ball = ({ gameState, onHit, onMiss, swingTrigger }: BallProps) => {
  const mesh = useRef<THREE.Mesh>(null);
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  const active = useRef(false);
  const hasResult = useRef(false);

  useEffect(() => {
    if (gameState === GameState.PITCHING && mesh.current) {
        const timeout = setTimeout(() => {
             if(mesh.current) {
                // Pitch Origin
                mesh.current.position.set(0, 1.2, MOUND_Z + 1.0); 
                
                // Target: Dead Center of Strike Zone for easy hitting
                const targetX = 0; 
                // Target Y: 0.9 matches the visual bat height perfectly
                const targetY = 0.9; 
                
                const startPos = mesh.current.position.clone();
                const targetPos = new THREE.Vector3(targetX, targetY, PLATE_Z);
                const direction = new THREE.Vector3().subVectors(targetPos, startPos).normalize();
                
                velocity.current.copy(direction.multiplyScalar(BALL_SPEED_BASE));
                
                active.current = true;
                hasResult.current = false;
             }
        }, 800);
        return () => clearTimeout(timeout);
    } else if (gameState === GameState.READY) {
        if(mesh.current) {
            mesh.current.position.set(0, -10, 0);
            active.current = false;
        }
    }
  }, [gameState]);

  useFrame((state, delta) => {
    if (!active.current || !mesh.current) return;
    
    // Move ball
    mesh.current.position.add(velocity.current.clone().multiplyScalar(delta));
    
    // Minimal gravity for arcade "straight" fastball feel
    velocity.current.y -= GRAVITY * delta * 0.1; 

    // Miss detection
    if (!hasResult.current && mesh.current.position.z > 3.0) { // Extended miss zone
      hasResult.current = true;
      active.current = false;
      onMiss();
    }
  });

  useEffect(() => {
      // Collision Check
      if (swingTrigger > 0 && active.current && !hasResult.current && mesh.current) {
          const ballPos = mesh.current.position;
          
          // VERY WIDE HIT WINDOW
          // Ball moves from -Z to +Z. Plate is 0.
          // -3.0 (Early/Front) to +1.5 (Late/Behind)
          if (ballPos.z > -3.0 && ballPos.z < 1.5) {
              // Hit detected
              hasResult.current = true;
              
              const timing = ballPos.z; 
              
              // Simple Hit logic
              const launchAngle = 0.3 + Math.random() * 0.5; // Upward arc
              const power = 35 + Math.random() * 15;
              
              // For RHB: Early (-Z) = Pull (Left Field, -X)
              // Late (+Z) = Push (Right Field, +X)
              const sideAngle = timing * 0.8; 

              velocity.current.set(
                  sideAngle + (Math.random() - 0.5) * 0.2,
                  power * Math.sin(launchAngle),
                  -1 * power * Math.cos(launchAngle)
              );
              
              let result = PitchResult.HIT;
              // Clean Hit conditions
              if (power > 42 && Math.abs(sideAngle) < 0.8) result = PitchResult.HOMERUN;
              if (Math.abs(sideAngle) > 1.2) result = PitchResult.FOUL;

              onHit(result, ballPos);
          }
      }
  }, [swingTrigger, onHit]);

  return (
    <mesh ref={mesh} position={[0, -10, 0]}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshStandardMaterial color="white" emissive="#444" />
    </mesh>
  );
};

interface GameSceneProps {
    gameState: GameState;
    onSwingInput: () => void;
    onResult: (result: PitchResult, dist: number) => void;
}

export const GameScene = ({ gameState, onSwingInput, onResult }: GameSceneProps) => {
  const [swingTrigger, setSwingTrigger] = useState(0);
  const [isSwinging, setIsSwinging] = useState(false);

  const handlePointerDown = () => {
    if (gameState === GameState.PITCHING || gameState === GameState.BALL_IN_PLAY) {
        setSwingTrigger(prev => prev + 1);
        setIsSwinging(true);
        onSwingInput();
        setTimeout(() => setIsSwinging(false), 300); 
    }
  };

  const handleHit = (result: PitchResult, pos: THREE.Vector3) => {
      const distance = result === PitchResult.FOUL ? 0 : 100 + Math.random() * 40; 
      onResult(result, distance);
  };

  const handleMiss = () => {
      onResult(PitchResult.STRIKE, 0);
  };

  return (
    <div className="w-full h-full relative cursor-pointer" onPointerDown={handlePointerDown}>
      <Canvas shadows dpr={[1, 1.5]} gl={{ toneMapping: THREE.NoToneMapping }}>
        {/* Adjusted Camera: Higher and angled down to see depth better */}
        <PerspectiveCamera makeDefault position={[0, 2.5, 5]} rotation={[-0.2, 0, 0]} fov={50} />
        
        <ambientLight intensity={0.7} />
        <directionalLight 
            position={[5, 10, 5]} 
            intensity={1.2} 
            castShadow 
            shadow-mapSize={[1024, 1024]}
        />
        <Environment preset="city" background={false} />
        <color attach="background" args={['#60a5fa']} />

        <RetroStadium />
        <VoxelPitcher isPitching={gameState === GameState.PITCHING} />
        <VoxelBatter isSwinging={isSwinging} />
        
        <Ball 
            gameState={gameState} 
            onHit={handleHit} 
            onMiss={handleMiss} 
            swingTrigger={swingTrigger}
        />

        <ContactShadows opacity={0.5} scale={20} blur={2.5} far={4} color="#000" />
      </Canvas>
    </div>
  );
};
