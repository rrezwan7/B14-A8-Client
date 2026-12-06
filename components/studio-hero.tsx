"use client";

import Image from "next/image";
import Link from "next/link";
import { A11y, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const slides = [
    {
        image: "/images/photo-studio.jpg",
        title: "Find the light for your next shoot.",
        description: "Explore photo studios by location, equipment, and hourly rate.",
    },
    {
        image: "/images/podcast-studio.jpg",
        title: "Give your next conversation a room.",
        description: "Find a podcast space with the microphones and capacity your guests need.",
    },
    {
        image: "/images/music-studio.jpg",
        title: "Make room for your next session.",
        description: "Compare music suites and reserve time for your next recording.",
    },
];

export function StudioHero() {
    return (
        <section aria-label="Discover creative studios" className="mb-10">
            <h1 className="sr-only">StudioSpace creative studio rentals</h1>
            <Swiper
                modules={[A11y, Keyboard, Navigation, Pagination]}
                slidesPerView={1}
                navigation
                pagination={{ clickable: true }}
                keyboard={{ enabled: true, onlyInViewport: true }}
                rewind
                className="overflow-hidden rounded-2xl [--swiper-navigation-color:white] [--swiper-navigation-size:1.25rem] [--swiper-pagination-color:white]"
            >
                {slides.map((slide, index) => (
                    <SwiperSlide key={slide.image}>
                        <div className="relative isolate flex min-h-96 items-end overflow-hidden bg-neutral-900 sm:min-h-[28rem]">
                            <Image
                                src={slide.image}
                                alt=""
                                fill
                                loading={index === 0 ? "eager" : "lazy"}
                                sizes="(max-width: 1152px) 100vw, 1152px"
                                className="-z-20 object-cover"
                            />
                            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/95 via-black/55 to-black/15" />

                            <div className="max-w-2xl px-12 pb-14 pt-16 text-white sm:px-16">
                                <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
                                    {slide.title}
                                </h2>
                                <p className="mt-3 max-w-lg text-base sm:text-lg">
                                    {slide.description}
                                </p>
                                <Link
                                    href="/studios"
                                    className="mt-6 inline-flex rounded-lg bg-white px-5 py-3 text-sm font-semibold text-neutral-950 hover:bg-neutral-200"
                                >
                                    Explore Studios
                                </Link>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
}