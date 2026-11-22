"use client";

import Image from "next/image";
import { skills } from "@/constants/skills";
import { Button } from "../ui/button";
import Section from "../ui/Section";
import ProjectCard from "./ProjectCard";
import HackathonList from "./HackathonList";
import { projects } from "@/constants/projects";
import Contact from "@/components/layouts/Contact";
import Education from "./Education";
import GithubGraph from "./GithubGraph";
import OpenSourceContributions from "./OpenSourceContributions";
import { SiGithub } from "react-icons/si";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import Link from "next/link";

const HeroSection = () => {
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveVideo(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <>
      
      <div
        className="w-full overflow-hidden"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, black 85%, transparent 100%)",
          maskImage:
            "linear-gradient(to bottom, black 85%, transparent 100%)",
        }}
      >
        <Image
          src="/dither/dither_samurai_banner.gif"
          alt="Dithered samurai resting under a starry night sky"
          width={1489}
          height={412}
          sizes="(max-width: 896px) 100vw, 896px"
          unoptimized
          priority
          className="w-full h-auto block bg-black"
        />
      </div>

     
      <Section id="home">
        <div className="flex flex-row justify-center items-center gap-3 sm:gap-8 w-full">
          <div className="text-gray-900 dark:text-white flex flex-col items-start text-left">
            <h1 className="text-2xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
              Hi, I&apos;m Sohail
            </h1>
            <p className="pt-1 sm:pt-2 text-sm sm:text-lg md:text-xl text-gray-600 dark:text-gray-300">
              Full Stack Developer
            </p>
          </div>

          <div className="shrink-0">
            <Image
              src="/Profile.jpg"
              alt="Profile Image"
              width={200}
              height={200}
              className="rounded-full w-20 h-20 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-52 lg:h-52 object-cover"
            />
          </div>
        </div>
      </Section>

      
      <Section title="About Me">
        <ul className="list-disc pl-5 space-y-3 sm:space-y-4 text-gray-600 dark:text-gray-300 leading-relaxed text-sm sm:text-base marker:text-gray-400 dark:marker:text-zinc-500">
          <li>
            I&apos;m a{" "}
            <span className="font-semibold text-gray-900 dark:text-white underline underline-offset-2 decoration-2">
              Full-Stack Developer
            </span>{" "}
            passionate about building digital products that combine thoughtful
            design, solid engineering, and meaningful user experiences.
          </li>
          <li>
            I design and develop modern web applications using{" "}
            <span className="font-semibold text-gray-900 dark:text-white underline underline-offset-2 decoration-2">
              React, Next.js, TypeScript, and Tailwind CSS
            </span>
            , focusing on clean architecture, performance, and intuitive
            interactions.
          </li>
          <li>
            Currently a{" "}
            <span className="font-semibold text-gray-900 dark:text-white underline underline-offset-2 decoration-2">
              1st-year MCA student
            </span>
            , I&apos;m exploring{" "}
            <span className="font-semibold text-gray-900 dark:text-white underline underline-offset-2 decoration-2">
              Generative AI, LLMs, LangChain, RAG, and LangGraph
            </span>{" "}
            while building intelligent applications and contributing to open
            source.
          </li>
        </ul>

        <span className="mt-4 sm:mt-5 inline-flex items-center gap-1.5 rounded-full border border-green-600/40 bg-green-500/10 px-3 py-1 text-xs font-medium text-green-600 dark:text-green-400">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
          Open to work
        </span>
      </Section>

      
      <Section id="education" title="Education">
        <Education />
      </Section>

      
      <Section id="skills" title="Skills">
        {Object.entries(skills).map(([category, skillList]) => (
          <div
            key={category}
            className="mb-4 sm:mb-6 last:mb-0 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4"
          >
            <h4 className="text-sm sm:text-lg font-semibold capitalize text-gray-600 dark:text-gray-400 sm:min-w-25 pt-2">
              {category}:
            </h4>

            <div className="flex flex-wrap gap-2">
              {skillList.map((skill) => {
                const Icon = skill.icon;
                return (
                  <span
                    key={skill.name}
                    className="inline-flex items-center gap-1.5 rounded-md border border-blue-600 dark:border-white bg-blue-500 dark:bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-white dark:text-black"
                  >
                    {Icon && <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
                    {skill.name}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </Section>

      {/* Projects */}
      <Section id="projects">
        <div className="w-full text-center">
          <div className="space-y-3 mb-12">
            <span className="inline-block rounded-full bg-gray-900 dark:bg-white px-4 py-1.5 text-xs sm:text-sm text-white dark:text-gray-900 font-semibold tracking-wide uppercase">
              Projects
            </span>
            <h2 className="font-bold text-gray-900 dark:text-white text-3xl tracking-tight sm:text-4xl md:text-5xl text-center">
              Projects & Experiments
            </h2>
            <p className="text-gray-500 dark:text-zinc-400 text-sm sm:text-base md:text-lg max-w-xl mx-auto text-center leading-relaxed">
              A collection of web projects ranging from foundational
              implementations to full-stack applications, showcasing my growth
              and practical problem-solving skills.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl mx-auto">
            {projects.slice(0, 4).map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                setActiveVideo={setActiveVideo}
              />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex justify-center mt-8"
          >
            <Link href="/projects">
              <Button className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 text-sm font-medium px-8 py-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl cursor-pointer">
                View All Projects
              </Button>
            </Link>
          </motion.div>
        </div>
      </Section>

      {/* Hackathons */}
      <Section id="hackathons">
        <div className="w-full text-center">
          <div className="space-y-3 mb-12">
            <span className="inline-block rounded-full bg-gray-900 dark:bg-white px-4 py-1.5 text-xs sm:text-sm text-white dark:text-gray-900 font-semibold tracking-wide uppercase">
              Hackathons
            </span>
            <h2 className="font-bold text-gray-900 dark:text-white text-3xl tracking-tight sm:text-4xl md:text-5xl text-center">
              Hackathon Participation
            </h2>
            <p className="text-gray-500 dark:text-zinc-400 text-sm sm:text-base md:text-lg max-w-xl mx-auto text-center leading-relaxed">
              Building innovative solutions under time pressure with talented teams.
            </p>
          </div>

          <HackathonList />
        </div>
      </Section>

      {/* GitHub */}
      <Section>
        <div className="w-full text-center">
          <div className="space-y-3 mb-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-900 dark:bg-white px-4 py-1.5 text-xs sm:text-sm text-white dark:text-gray-900 font-semibold tracking-wide uppercase">
              <SiGithub className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              GitHub
            </span>
            <h2 className="font-bold text-gray-900 dark:text-white text-3xl tracking-tight sm:text-4xl md:text-5xl text-center">
              Contributions
            </h2>
          </div>

          <GithubGraph />

          <OpenSourceContributions />
        </div>
      </Section>

      {/* Contact */}
      <Section>
        <Contact />
      </Section>

      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveVideo(null)}
            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 cursor-pointer p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-black rounded-xl overflow-hidden w-full max-w-3xl shadow-2xl"
            >
              <button
                onClick={() => setActiveVideo(null)}
                aria-label="Close video"
                className="absolute top-3 right-3 p-2 bg-zinc-800/80 hover:bg-zinc-700 rounded-full cursor-pointer transition-colors z-50"
              >
                <X size={20} className="text-zinc-200" />
              </button>

              {activeVideo.includes("youtube") || activeVideo.includes("youtu.be") ? (
                <iframe
                  src={activeVideo}
                  className="w-full aspect-video border-0"
                  allowFullScreen
                  allow="autoplay; encrypted-media"
                />
              ) : (
                <video
                  src={activeVideo}
                  className="w-full h-auto"
                  controls
                  autoPlay
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default HeroSection;
