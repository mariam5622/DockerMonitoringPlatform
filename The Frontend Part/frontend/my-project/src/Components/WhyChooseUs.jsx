import React from "react";
import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";

const features = [
    {
        title: "Seamless Integration",
        description: "Easily integrate with your existing Docker workflow without disruptions.",
    },
    {
        title: "Real-Time Monitoring",
        description: "Track container performance and logs in real time with a clean dashboard.",
    },
    {
        title: "Lightning-Fast Deployments",
        description: "Deploy containers instantly with a single click and zero downtime.",
    },
    {
        title: "Enterprise-Grade Security",
        description: "Your containers are protected with best-in-class encryption and security protocols.",
    },
];

export default function WhyChooseUs() {
    return (
        <section
            className="relative flex flex-col items-center justify-center py-32 min-h-screen text-center"
            style={{
                // background: "linear-gradient(to bottom, #e3eaf5, #ffffff)"
            }}
        >
            <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                viewport={{ once: true }}
                className="text-5xl font-semibold text-gray-900 mb-12"
            >
                Why Choose Us?
            </motion.h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 max-w-4xl px-6">
                {features.map((feature, i) => (
                    <motion.div
                        key={i}
                        className="flex items-start p-6 bg-white/70 backdrop-blur-lg shadow-xl rounded-3xl border border-gray-200"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: i * 0.2 }}
                    >
                        <CheckCircle className="text-blue-600 w-10 h-10 flex-shrink-0 mr-4" />
                        <div className="text-left">
                            <h3 className="text-2xl font-medium text-gray-900">{feature.title}</h3>
                            <p className="text-gray-700 mt-2">{feature.description}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}
