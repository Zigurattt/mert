"use client";

import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface TimeSlot {
  time: string;
  available: boolean;
}

interface DaySchedule {
  date: string;
  dayName: string;
  dayNumber: number;
  slots: TimeSlot[];
  hasAvailability: boolean;
}

interface LawyerService {
  name: string;
  price: number;
}

interface LawyerSchedulingProps {
  lawyer: {
    id: string;
    name: string;
    experience: number;
    location: string;
    completed_cases: number;
    consultation_type: string;
    profile_image?: string;
    specialization: string;
  };
  services?: LawyerService[];
  weekSchedule?: DaySchedule[];
  onServiceChange?: (service: LawyerService) => void;
  onTimeSlotSelect?: (day: string, time: string) => void;
  onWeekChange?: (direction: "prev" | "next") => void;
  enableAnimations?: boolean;
  className?: string;
  onClose?: () => void;
}

const defaultServices: LawyerService[] = [
  { name: "Danışmanlık", price: 2000 },
  { name: "Dava Takibi", price: 5000 },
  { name: "Sözleşme İncelemesi", price: 1500 },
  { name: "Hukuki Görüş", price: 1000 }
];

const defaultWeekSchedule: DaySchedule[] = [
  {
    date: "Aug 17",
    dayName: "Bugün",
    dayNumber: 17,
    hasAvailability: true,
    slots: [
      { time: "10:30", available: true },
      { time: "11:00", available: true },
      { time: "11:30", available: true },
      { time: "12:00", available: true },
      { time: "12:30", available: true },
      { time: "13:00", available: false },
      { time: "13:30", available: true },
      { time: "14:00", available: true },
      { time: "14:30", available: true },
      { time: "15:00", available: true }
    ]
  },
  {
    date: "Aug 18",
    dayName: "Sal",
    dayNumber: 18,
    hasAvailability: true,
    slots: [
      { time: "10:30", available: true },
      { time: "11:00", available: true },
      { time: "11:30", available: true },
      { time: "12:00", available: true },
      { time: "15:00", available: true }
    ]
  },
  {
    date: "Aug 19",
    dayName: "Çar",
    dayNumber: 19,
    hasAvailability: true,
    slots: [
      { time: "11:00", available: true },
      { time: "12:00", available: true },
      { time: "12:30", available: true },
      { time: "13:30", available: false },
      { time: "14:00", available: true },
      { time: "14:30", available: true },
      { time: "15:00", available: true }
    ]
  },
  {
    date: "Aug 20",
    dayName: "Per",
    dayNumber: 20,
    hasAvailability: false,
    slots: []
  },
  {
    date: "Aug 21",
    dayName: "Cum",
    dayNumber: 21,
    hasAvailability: false,
    slots: []
  },
  {
    date: "Aug 22",
    dayName: "Cmt",
    dayNumber: 22,
    hasAvailability: false,
    slots: []
  }
];

export function LawyerSchedulingCard({
  lawyer,
  services = defaultServices,
  weekSchedule = defaultWeekSchedule,
  onServiceChange,
  onTimeSlotSelect,
  onWeekChange,
  enableAnimations = true,
  className,
  onClose
}: LawyerSchedulingProps) {
  const [selectedService, setSelectedService] = useState(services[0]);
  const [isServiceDropdownOpen, setIsServiceDropdownOpen] = useState(false);
  const [weekRange] = useState("17 - 22 Ağustos");
  const [showConfirmationView, setShowConfirmationView] = useState(false);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<{day: string, time: string, dayName: string} | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const shouldAnimate = enableAnimations && !shouldReduceMotion;
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsServiceDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Close dropdown on escape key
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsServiceDropdownOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscapeKey);
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, []);

  const handleServiceChange = (service: LawyerService) => {
    setSelectedService(service);
    setIsServiceDropdownOpen(false);
    onServiceChange?.(service);
  };

  const handleTimeSlotClick = (day: string, time: string) => {
    const dayInfo = weekSchedule.find(d => d.date === day);
    setSelectedTimeSlot({
      day,
      time,
      dayName: dayInfo?.dayName || day
    });
    setShowConfirmationView(true);
    onTimeSlotSelect?.(day, time);
  };

  const handleBackToMain = () => {
    setShowConfirmationView(false);
    setSelectedTimeSlot(null);
  };

  const handleConfirmBooking = () => {
    // Handle booking confirmation logic here
    setShowConfirmationView(false);
    setSelectedTimeSlot(null);
    onClose?.();
  };

  const handleWeekNavigation = (direction: "prev" | "next") => {
    onWeekChange?.(direction);
  };

  // Animation variants
  const containerVariants = shouldAnimate ? {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1,
      }
    }
  } : {};

  const itemVariants = shouldAnimate ? {
    hidden: { 
      opacity: 0, 
      x: -25,
      scale: 0.95,
      filter: "blur(4px)"
    },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      filter: "blur(0px)",
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 28,
        mass: 0.6,
      },
    },
  } : {};

  const timeSlotVariants = shouldAnimate ? {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 25,
      }
    }
  } : {};

  return (
    <motion.div
      variants={shouldAnimate ? containerVariants : {}}
      initial={shouldAnimate ? "hidden" : "visible"}
      animate="visible"
      className={cn(
        "bg-slate-900 rounded-xl border border-slate-700 shadow-lg overflow-hidden max-w-2xl relative",
        className
      )}
    >
      <div className="relative h-auto">
        {/* Main Content */}
        <motion.div
          initial={false}
          animate={{ 
            y: showConfirmationView ? "-20px" : "0px",
            opacity: showConfirmationView ? 0.3 : 1,
            scale: showConfirmationView ? 0.95 : 1
          }}
          transition={{ 
            type: "spring", 
            stiffness: 300, 
            damping: 30,
            mass: 0.8
          }}
          className="w-full"
        >
      {/* Lawyer Profile Header */}
      <motion.div 
        variants={shouldAnimate ? itemVariants : {}}
        className="p-6 pb-6"
      >
        <div className="flex items-start justify-between gap-6">
          {/* Left Side - Profile Image */}
          <motion.div
            whileHover={shouldAnimate ? { 
              scale: 1.05,
              transition: { type: "spring", stiffness: 400, damping: 25 }
            } : {}}
            className="flex-shrink-0"
          >
            <img
              src={lawyer.profile_image || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"}
              alt={lawyer.name}
              className="w-16 h-16 rounded-lg object-cover"
            />
          </motion.div>

          {/* Center - Lawyer Info */}
          <div className="flex-1 min-w-0 space-y-4">
            <h2 className="text-xl font-semibold text-white">
              {lawyer.name}
            </h2>
            
            {/* Experience and Details Row */}
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-slate-400" />
                <span className="font-medium">{lawyer.experience} yıl deneyim</span>
              </div>
              <span>•</span>
              <span>{lawyer.completed_cases} tamamlanan dava</span>
              <span>•</span>
              <span>{lawyer.location}</span>
            </div>
            
            {/* Working Model */}
            <div className="text-sm text-slate-300">
              <span className="font-medium">Çalışma Modeli: </span>
              <span>{lawyer.consultation_type}</span>
            </div>
          </div>

          {/* Right Side - Pricing */}
          <motion.div
            initial={shouldAnimate ? { 
              opacity: 0, 
              scale: 0.8,
              x: 20,
              filter: "blur(4px)"
            } : {}}
            animate={shouldAnimate ? {
              opacity: 1,
              scale: 1,
              x: 0,
              filter: "blur(0px)"
            } : {}}
            transition={shouldAnimate ? {
              type: "spring",
              stiffness: 400,
              damping: 25,
              delay: 0.3,
              mass: 0.6
            } : {}}
            className="text-right flex-shrink-0"
          >
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Seçilen Hizmet</p>
            <motion.p 
              className="text-2xl font-bold text-yellow-400"
              initial={shouldAnimate ? { scale: 0.5 } : {}}
              animate={shouldAnimate ? { scale: 1 } : {}}
              transition={shouldAnimate ? {
                type: "spring",
                stiffness: 500,
                damping: 20,
                delay: 0.5
              } : {}}
            >
              {selectedService.price} TL
            </motion.p>
          </motion.div>
        </div>
      </motion.div>

      {/* Service Selector */}
      <motion.div 
        variants={shouldAnimate ? itemVariants : {}}
        className="px-6 pb-4 relative z-50"
        style={{ overflow: 'visible' }}
      >
        <label className="block text-sm text-slate-300 mb-2">
          Hizmet Seçiniz
        </label>
        <div className="relative z-50" ref={dropdownRef}>
          <motion.button
            whileHover={shouldAnimate ? {
              scale: 1.01,
              transition: { type: "spring", stiffness: 400, damping: 25 }
            } : {}}
            whileTap={shouldAnimate ? { scale: 0.99 } : {}}
            onClick={() => setIsServiceDropdownOpen(!isServiceDropdownOpen)}
            aria-expanded={isServiceDropdownOpen}
            aria-haspopup="listbox"
            className="w-full flex items-center justify-between p-3 bg-slate-800 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors text-white"
          >
            <span>{selectedService.name}</span>
            <ChevronDown className={cn(
              "w-4 h-4 text-slate-400 transition-transform",
              isServiceDropdownOpen && "rotate-180"
            )} />
          </motion.button>

          {/* Dropdown Menu */}
          <AnimatePresence>
            {isServiceDropdownOpen && (
              <motion.div
                initial={shouldAnimate ? { opacity: 0, y: -10, scale: 0.95 } : {}}
                animate={shouldAnimate ? { opacity: 1, y: 0, scale: 1 } : {}}
                exit={shouldAnimate ? { opacity: 0, y: -10, scale: 0.95 } : {}}
                transition={shouldAnimate ? { type: "spring", stiffness: 400, damping: 25 } : {}}
                className="absolute top-full left-0 right-0 mt-2 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-[9999] overflow-hidden"
                role="listbox"
              >
                {services.map((service, index) => (
                  <motion.button
                    key={service.name}
                    initial={shouldAnimate ? { opacity: 0, x: -10 } : {}}
                    animate={shouldAnimate ? { opacity: 1, x: 0 } : {}}
                    transition={shouldAnimate ? { delay: index * 0.05 } : {}}
                    whileHover={shouldAnimate ? {
                      backgroundColor: "rgba(51, 65, 85, 0.8)",
                      transition: { duration: 0.15 }
                    } : {}}
                    onClick={() => handleServiceChange(service)}
                    role="option"
                    aria-selected={service.name === selectedService.name}
                    className="w-full text-left p-3 hover:bg-slate-700 transition-colors text-white flex justify-between items-center"
                  >
                    <span>{service.name}</span>
                    <span className="text-yellow-400 font-medium">{service.price} TL</span>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Separator */}
      <motion.div 
        variants={shouldAnimate ? itemVariants : {}}
        className="mx-6 border-t border-slate-700"
      />

      {/* Week Navigation */}
      <motion.div 
        variants={shouldAnimate ? itemVariants : {}}
        className="p-6 pb-4"
      >
        <div className="flex items-center justify-between">
          <motion.button
            whileHover={shouldAnimate ? {
              scale: 1.05,
              transition: { type: "spring", stiffness: 400, damping: 25 }
            } : {}}
            whileTap={shouldAnimate ? { scale: 0.95 } : {}}
            onClick={() => handleWeekNavigation("prev")}
            aria-label="Önceki hafta"
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
          >
            <ChevronLeft className="w-5 h-5 text-slate-400" />
          </motion.button>

          <h3 className="font-semibold text-white">
            {weekRange}
          </h3>

          <motion.button
            whileHover={shouldAnimate ? {
              scale: 1.05,
              transition: { type: "spring", stiffness: 400, damping: 25 }
            } : {}}
            whileTap={shouldAnimate ? { scale: 0.95 } : {}}
            onClick={() => handleWeekNavigation("next")}
            aria-label="Sonraki hafta"
            className="p-2 hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
          >
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </motion.button>
        </div>
      </motion.div>

      {/* Daily Schedule */}
      <motion.div 
        variants={shouldAnimate ? itemVariants : {}}
        className="px-6 pb-6 space-y-4"
      >
        {weekSchedule.map((day) => (
          <motion.div
            key={day.date}
            variants={shouldAnimate ? itemVariants : {}}
            className="space-y-3"
          >
            {/* Day Header */}
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-white">
                  {day.dayName}, {day.date}
                </h4>
              </div>
              {!day.hasAvailability && (
                <span className="text-sm text-slate-400">
                  Müsait Değil
                </span>
              )}
            </div>

            {/* Time Slots */}
            {day.hasAvailability && (
              <motion.div 
                variants={shouldAnimate ? containerVariants : {}}
                className="flex flex-wrap gap-2"
              >
                {day.slots.map((slot) => (
                  <motion.button
                    key={`${day.date}-${slot.time}`}
                    variants={shouldAnimate ? timeSlotVariants : {}}
                    whileHover={shouldAnimate && slot.available ? {
                      scale: 1.05,
                      y: -2,
                      transition: { type: "spring", stiffness: 400, damping: 25 }
                    } : {}}
                    whileTap={shouldAnimate && slot.available ? { scale: 0.98 } : {}}
                    onClick={() => slot.available && handleTimeSlotClick(day.date, slot.time)}
                    disabled={!slot.available}
                    aria-label={`${slot.available ? 'Randevu al' : 'Müsait değil'} ${slot.time} saatinde ${day.dayName}, ${day.date}`}
                    className={cn(
                      "px-3 py-1.5 text-sm rounded-lg border transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400/50",
                      slot.available
                        ? "bg-slate-800 border-slate-600 hover:border-slate-500 hover:bg-slate-700 text-white cursor-pointer"
                        : "bg-slate-800/50 border-slate-700 text-slate-500 cursor-not-allowed opacity-60"
                    )}
                  >
                    {slot.time}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </motion.div>
        ))}
      </motion.div>

      {/* Bottom Actions */}
      <motion.div 
        variants={shouldAnimate ? itemVariants : {}}
        className="border-t border-slate-700 p-6"
      >
        <div className="flex gap-3">
          <motion.button
            whileHover={shouldAnimate ? {
              scale: 1.02,
              transition: { type: "spring", stiffness: 400, damping: 25 }
            } : {}}
            whileTap={shouldAnimate ? { scale: 0.98 } : {}}
            onClick={onClose}
            className="flex-1 bg-slate-800 text-slate-300 py-2.5 rounded-lg hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
          >
            İptal
          </motion.button>
          <motion.button
            whileHover={shouldAnimate ? {
              scale: 1.02,
              transition: { type: "spring", stiffness: 400, damping: 25 }
            } : {}}
            whileTap={shouldAnimate ? { scale: 0.98 } : {}}
            className="flex-1 bg-yellow-500 text-slate-900 py-2.5 rounded-lg hover:bg-yellow-400 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-yellow-400/50"
          >
            İleri
          </motion.button>
        </div>
      </motion.div>
      </motion.div>

      {/* Confirmation View */}
      <motion.div
        initial={false}
        animate={{ 
          y: showConfirmationView ? "0%" : "100%",
          opacity: showConfirmationView ? 1 : 0 
        }}
        transition={{ 
          type: "spring", 
          stiffness: 300, 
          damping: 30,
          mass: 0.8
        }}
        className="absolute top-0 left-0 w-full h-full bg-slate-900"
      >
        <div className="p-6 space-y-6">
          {/* Header with back button */}
          <div className="flex items-center justify-between">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleBackToMain}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">Geri</span>
            </motion.button>
            <h3 className="text-lg font-semibold text-white">Randevu Onayla</h3>
            <div></div> {/* Spacer for centering */}
          </div>

          {/* Lawyer info summary */}
          <div className="flex items-center gap-4 p-4 bg-slate-800/50 rounded-lg">
            <img
              src={lawyer.profile_image || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"}
              alt={lawyer.name}
              className="w-12 h-12 rounded-lg object-cover"
            />
            <div>
              <h4 className="font-semibold text-white">{lawyer.name}</h4>
              <p className="text-sm text-slate-300">{lawyer.specialization}</p>
            </div>
          </div>

          {/* Booking details */}
          {selectedTimeSlot && (
            <div className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-slate-400 uppercase tracking-wide mb-2">Randevu Detayları</p>
                <div className="bg-yellow-500/10 border border-yellow-400/20 rounded-lg p-4">
                  <p className="text-lg font-semibold text-white">
                    {selectedTimeSlot.dayName}, {selectedTimeSlot.day}
                  </p>
                  <p className="text-xl font-bold text-yellow-400">
                    {selectedTimeSlot.time}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400">Hizmet:</span>
                  <span className="text-white font-medium">{selectedService.name}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400">Süre:</span>
                  <span className="text-white font-medium">1 saat</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400">Ücret:</span>
                  <span className="text-white font-medium">{selectedService.price} TL</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400">Konum:</span>
                  <span className="text-white font-medium">{lawyer.location}</span>
                </div>
              </div>
            </div>
          )}

          {/* Confirm button */}
          <motion.button
            whileHover={shouldAnimate ? { scale: 1.02, y: -1 } : {}}
            whileTap={shouldAnimate ? { scale: 0.98 } : {}}
            onClick={handleConfirmBooking}
            className="w-full relative overflow-hidden py-3 rounded-lg font-semibold transition-all duration-300 bg-yellow-500 hover:bg-yellow-400 text-slate-900 border cursor-pointer group"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              RANDEVU ONAYLA
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </span>
            {/* Gradient shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-out" />
          </motion.button>
        </div>
      </motion.div>
    </div>
  </motion.div>
  );
}