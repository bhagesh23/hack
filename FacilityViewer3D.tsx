import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Box, Plane, Text } from '@react-three/drei';
import * as THREE from 'three';

interface FacilityViewer3DProps {
  facilityType?: string;
  seatingArrangement?: string;
  capacity?: number;
}

function Room({ seatingArrangement = 'theater', capacity = 50 }: { seatingArrangement?: string; capacity?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  const getSeatingLayout = () => {
    const seats: JSX.Element[] = [];
    const seatSize = 0.4;
    const spacing = 0.6;

    if (seatingArrangement === 'theater') {
      const rows = Math.ceil(Math.sqrt(capacity));
      const cols = Math.ceil(capacity / rows);

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          if (row * cols + col < capacity) {
            seats.push(
              <Box
                key={`seat-${row}-${col}`}
                args={[seatSize, seatSize, seatSize]}
                position={[
                  (col - cols / 2) * spacing,
                  seatSize / 2,
                  (row - rows / 2) * spacing + 2,
                ]}
              >
                <meshStandardMaterial color="#3b82f6" />
              </Box>
            );
          }
        }
      }
    } else if (seatingArrangement === 'classroom') {
      const rows = Math.ceil(capacity / 6);
      const cols = 6;

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          if (row * cols + col < capacity) {
            seats.push(
              <Box
                key={`seat-${row}-${col}`}
                args={[seatSize, seatSize, seatSize]}
                position={[
                  (col - cols / 2) * spacing,
                  seatSize / 2,
                  (row - rows / 2) * spacing + 2,
                ]}
              >
                <meshStandardMaterial color="#10b981" />
              </Box>
            );
          }
        }
      }
    } else if (seatingArrangement === 'roundtable') {
      const tables = Math.ceil(capacity / 8);
      const seatsPerTable = Math.ceil(capacity / tables);

      for (let t = 0; t < tables; t++) {
        const angle = (t / tables) * Math.PI * 2;
        const radius = 3;
        const tableX = Math.cos(angle) * radius;
        const tableZ = Math.sin(angle) * radius;

        seats.push(
          <Box
            key={`table-${t}`}
            args={[1.5, 0.1, 1.5]}
            position={[tableX, 0.8, tableZ]}
          >
            <meshStandardMaterial color="#8b5cf6" />
          </Box>
        );

        for (let s = 0; s < seatsPerTable && t * seatsPerTable + s < capacity; s++) {
          const seatAngle = (s / seatsPerTable) * Math.PI * 2;
          const seatRadius = 1.2;
          seats.push(
            <Box
              key={`seat-${t}-${s}`}
              args={[seatSize, seatSize, seatSize]}
              position={[
                tableX + Math.cos(seatAngle) * seatRadius,
                seatSize / 2,
                tableZ + Math.sin(seatAngle) * seatRadius,
              ]}
            >
              <meshStandardMaterial color="#f59e0b" />
            </Box>
          );
        }
      }
    }

    return seats;
  };

  return (
    <group ref={groupRef}>
      <Plane args={[20, 20]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#e2e8f0" />
      </Plane>

      <Box args={[0.1, 3, 15]} position={[-7.5, 1.5, 0]}>
        <meshStandardMaterial color="#cbd5e1" />
      </Box>
      <Box args={[0.1, 3, 15]} position={[7.5, 1.5, 0]}>
        <meshStandardMaterial color="#cbd5e1" />
      </Box>
      <Box args={[15, 3, 0.1]} position={[0, 1.5, -7.5]}>
        <meshStandardMaterial color="#cbd5e1" />
      </Box>
      <Box args={[15, 3, 0.1]} position={[0, 1.5, 7.5]}>
        <meshStandardMaterial color="#cbd5e1" />
      </Box>

      <Box args={[8, 0.05, 3]} position={[0, 1, -6]}>
        <meshStandardMaterial color="#1e293b" />
      </Box>

      {getSeatingLayout()}
    </group>
  );
}

export default function FacilityViewer3D({
  seatingArrangement = 'theater',
  capacity = 50
}: FacilityViewer3DProps) {
  return (
    <div className="w-full h-[500px] rounded-xl overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700">
      <Canvas>
        <PerspectiveCamera makeDefault position={[10, 8, 10]} />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          maxPolarAngle={Math.PI / 2}
          minDistance={5}
          maxDistance={20}
        />

        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <directionalLight position={[-10, 10, -5]} intensity={0.5} />

        <Room seatingArrangement={seatingArrangement} capacity={capacity} />
      </Canvas>

      <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-lg p-3 text-xs">
        <div className="font-medium text-slate-800 dark:text-white mb-1">
          Interactive 3D View
        </div>
        <div className="text-slate-600 dark:text-slate-400">
          Drag to rotate • Scroll to zoom • Right-click to pan
        </div>
      </div>
    </div>
  );
}
