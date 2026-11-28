"use client"

import { useEffect, useRef, useState } from "react"

const scheduleColors = ["bg-primary", "bg-secondary", "bg-accent"]

export function ScheduleSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  const schedules = [
    {
      id: "sch-1",
      day: "31",
      month: "11월",
      title: "<그리스도를 따라서> 3권 번역 작업",
      dateInfo: "2026년 11월 28일 · 오전 7시",
      description: "번역의 정확도를 높이는 작업."
    },
    {
      id: "sch-2",
      day: "30",
      month: "12월",
      title: "<그리스도를 따라서> 3권 챕터 작업",
      dateInfo: "2026년 12월 1일 · 오전 11시",
      description: "각 챕터 구성하기"
    },
    {
      id: "sch-3",
      day: "25",
      month: "12월",
      title: "<그리스도를 따라서> 3권 교정작업",
      dateInfo: "2026년 12월 16일",
      description: "오탈자, 문단 구성 등 확인"
    }
  ]

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  if (schedules.length === 0) {
    return null
  }

  return (
    <section ref={sectionRef} className="py-20 bg-muted/30" id="schedule">
      {/* 노란색 바 Shimmer 애니메이션을 위한 키프레임 스타일 */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scheduleShimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-schedule-shimmer {
          animation: scheduleShimmer 2.5s infinite linear;
        }
      `}} />

      <div className="container px-4 mx-auto">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground font-serif">
            사역일정
          </h2>
          
          {/* 노란색/앰버 톤 Base + 진입 시 Width 확장 + 내부 Shimmer 광원 무한 이동 */}
          <div
            className={`h-1 bg-amber-500/80 mx-auto mt-4 rounded overflow-hidden relative transition-all duration-700 ease-out ${
              isVisible ? "w-12 opacity-100" : "w-0 opacity-0"
            }`}
          >
            <div className="absolute inset-0 h-full w-full animate-schedule-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {schedules.map((sch, index) => {
            const colorClass = scheduleColors[index % scheduleColors.length]

            return (
              <div
                key={sch.id}
                className={`flex flex-col sm:flex-row items-start gap-6 p-6 rounded-xl bg-card shadow-md ring-1 ring-border/50 transition-all duration-700 transform ${
                  isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                } hover:shadow-lg`}
                style={{ transitionDelay: `${(index + 1) * 150}ms` }}
              >
                <div className={`flex flex-col items-center justify-center w-16 h-16 rounded-xl text-white shrink-0 shadow-sm ${colorClass}`}>
                  <span className="text-xl font-bold leading-none">{sch.day}</span>
                  <span className="text-xs mt-1 opacity-90">{sch.month}</span>
                </div>

                <div className="space-y-1 text-left">
                  <h3 className="text-lg font-bold text-foreground">
                    {sch.title}
                  </h3>
                  <p className="text-sm text-primary/90 font-medium">
                    {sch.dateInfo}
                  </p>
                  <p className="text-base text-muted-foreground pt-1">
                    {sch.description}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
