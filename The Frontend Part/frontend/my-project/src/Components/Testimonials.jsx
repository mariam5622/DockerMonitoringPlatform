import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const testimonials = [
    {
        name: "Sophia Carter",
        role: "DevOps Engineer",
        quote: "Zeus Stack completely transformed how we handle container deployments. It's a must-have!",
    },
    {
        name: "James Nguyen",
        role: "Software Architect",
        quote: "The real-time monitoring is a game-changer. I can track all my containers in one place effortlessly.",
    },
    {
        name: "Emily Johnson",
        role: "Cloud Engineer",
        quote: "Minimalist UI, powerful features. This is hands-down the best Docker management tool out there!",
    },
];

export default function Testimonials() {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
        }, 5000); 
        return () => clearInterval(interval);
    }, []);

    return (
        <section
            className="relative flex flex-col items-center justify-center min-h-screen py-32 text-center"
            style={{
                // background: "linear-gradient(to bottom, #f3f4f6, #ffffff)", // Soft Apple-like gradient
            }}
        >
            <h2 className="text-5xl font-semibold text-gray-900 mb-12">What Our Users Say</h2>

            <div className="relative w-full max-w-2xl px-8">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.6 }}
                        className="bg-white/70 backdrop-blur-lg p-8 rounded-3xl shadow-xl border border-gray-200"
                    >
                        <p className="text-xl text-gray-900 italic">&ldquo;{testimonials[index].quote}&rdquo;</p>
                        <div className="mt-6 text-gray-700">
                            <h3 className="text-lg font-medium">{testimonials[index].name}</h3>
                            <p className="text-sm">{testimonials[index].role}</p>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>
        </section>
    );
}
