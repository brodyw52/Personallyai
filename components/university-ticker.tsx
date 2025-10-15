"use client"

import Image from "next/image"

const universities = [
  {
    name: "Case Western Reserve University",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-RZlfESJMDk6sJeca5CseXMt7xMqTm4.png",
  },
  {
    name: "University of Pennsylvania",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-itdwEywKxbffTvmvQ9Vn3YHtNLhLq1.png",
  },
  {
    name: "Babson College",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-Ufi59i8BQbBuJ3D22EPf4mpSwAtchH.png",
  },
  {
    name: "Yale University",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-VbBgqlZnCWYCvs708O64H8dCxRTZRK.png",
  },
  {
    name: "University of Virginia",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-JSxScdsLs2rWbwdH6CtuRuV1JKlbTt.png",
  },
  {
    name: "Emory University",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-LixDJXKWjxzUjhr8hUkNaA8PZgVKkO.png",
  },
  {
    name: "Ohio State University",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-cr84TJNW5jjza8uI2VQOfuKPBoLGEA.png",
  },
  {
    name: "University of Michigan",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-ki4WdRIgbhZViVNsP7RA2HuUlHxDqy.png",
  },
  {
    name: "Denison University",
    logo: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-BjdGKUtrC0E9TU0ghRNUyX5MJDxqhT.png",
  },
]

export function UniversityTicker() {
  return (
    <div className="w-full overflow-hidden py-8">
      <div className="text-center mb-6">
        <p className="text-sm font-medium text-gray-600" style={{ fontFamily: "Roboto, sans-serif" }}>
          Used by students at
        </p>
      </div>
      <div className="relative">
        <div className="flex animate-scroll">
          {/* First set of logos */}
          {universities.map((university, index) => (
            <div key={`first-${index}`} className="flex-shrink-0 mx-8">
              <Image
                src={university.logo || "/placeholder.svg"}
                alt={university.name}
                width={48}
                height={48}
                className="h-12 w-12 object-cover rounded-lg filter grayscale opacity-60 hover:opacity-80 transition-opacity duration-300"
                style={{
                  filter: "grayscale(100%) brightness(0.6)",
                  mixBlendMode: "multiply",
                  backgroundColor: "transparent",
                }}
              />
            </div>
          ))}
          {/* Duplicate set for seamless loop */}
          {universities.map((university, index) => (
            <div key={`second-${index}`} className="flex-shrink-0 mx-8">
              <Image
                src={university.logo || "/placeholder.svg"}
                alt={university.name}
                width={48}
                height={48}
                className="h-12 w-12 object-cover rounded-lg filter grayscale opacity-60 hover:opacity-80 transition-opacity duration-300"
                style={{
                  filter: "grayscale(100%) brightness(0.6)",
                  mixBlendMode: "multiply",
                  backgroundColor: "transparent",
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
