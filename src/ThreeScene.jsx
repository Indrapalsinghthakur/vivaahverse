
import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ThreeScene() {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      45,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100
    )
    camera.position.z = 7

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    mount.appendChild(renderer.domElement)

    scene.add(new THREE.AmbientLight(0xffffff, 1.5))

    const light = new THREE.PointLight(0xffd58a, 35)
    light.position.set(2, 3, 5)
    scene.add(light)

    const group = new THREE.Group()
    scene.add(group)

    const gold = new THREE.MeshStandardMaterial({
      color: 0xd7ad62,
      metalness: 0.85,
      roughness: 0.2
    })

    const ringGeometry = new THREE.TorusGeometry(1.25, 0.025, 16, 100)

    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(ringGeometry, gold)
      ring.rotation.x = i * 0.9
      ring.rotation.y = i * 0.65
      ring.scale.setScalar(1 - i * 0.13)
      group.add(ring)
    }

    const particles = new THREE.BufferGeometry()
    const positions = new Float32Array(180 * 3)

    for (let i = 0; i < 180; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3
    }

    particles.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    )

    const particleMaterial = new THREE.PointsMaterial({
      color: 0xe8c47d,
      size: 0.035,
      transparent: true,
      opacity: 0.8
    })

    const stars = new THREE.Points(particles, particleMaterial)
    scene.add(stars)

    let frame
    let animationId

    const animate = () => {
      animationId = requestAnimationFrame(animate)
      group.rotation.y += 0.004
      group.rotation.x += 0.002
      stars.rotation.y -= 0.0008
      group.position.y = Math.sin(Date.now() * 0.001) * 0.12
      renderer.render(scene, camera)
    }

    const resize = () => {
      const width = mount.clientWidth
      const height = mount.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }

    animate()
    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      ringGeometry.dispose()
      gold.dispose()
      particles.dispose()
      particleMaterial.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={mountRef} className="three-scene" />
}
