import React from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Play, Package, Settings, Rocket } from "lucide-react";

export default function HowItWorks() {
    const steps = [
        {
            icon: <Play size={32} className="text-gray-900" />,
            title: "Install & Connect",
            description: "Set up Docker Manager and connect your remote Docker environment.",
        },
        {
            icon: <Package size={32} className="text-gray-900" />,
            title: "Manage Images",
            description: "Build, pull, push, and organize your Docker images effortlessly.",
        },
        {
            icon: <Settings size={32} className="text-gray-900" />,
            title: "Control Containers",
            description: "Start, stop, restart, and monitor your containers in real-time.",
        },
        {
            icon: <Rocket size={32} className="text-gray-900" />,
            title: "Deploy & Scale",
            description: "Deploy your applications with confidence and scale seamlessly.",
        },
    ];

    return (
        <div className="py-32  text-center">
            <motion.h2
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                viewport={{ once: true }}
                className="text-5xl font-semibold text-gray-900 mb-16"
            >
                How It Works
            </motion.h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 max-w-6xl mx-auto px-6">
                {steps.map((step, index) => {
                    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.2 });

                    return (
                        <motion.div
                            key={index}
                            ref={ref}
                            initial={{ opacity: 0, y: 40, scale: 0.95 }}
                            animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
                            transition={{ duration: 0.6, ease: "easeOut", delay: index * 0.2 }}
                            className="bg-white/50 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/40
                         transition hover:scale-105 hover:shadow-xl"
                        >
                            <div className="mb-6">{step.icon}</div>
                            <h3 className="text-2xl font-medium text-gray-900">{step.title}</h3>
                            <p className="text-gray-600 mt-2">{step.description}</p>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
