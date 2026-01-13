"use client"

import { useState, useEffect, useMemo, lazy, Suspense } from "react"
import { ChevronLeft, ChevronRight, Clock, Globe, Video, MapPin, GraduationCap, Scale, Building2, AlertCircle, Wallet, Navigation } from "lucide-react"

// Lazy load the map modal
const LocationMapModal = lazy(() => import("@/components/LocationMapModal"))
import { VerifiedAvatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ShimmerButton } from "@/components/ui/shimmer-button"
import { cn } from "@/lib/utils"
import { format, addMonths, subMonths, getDaysInMonth, startOfMonth, getDay, isBefore, isAfter, isSameMonth } from "date-fns"
import { tr } from "date-fns/locale"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// Sabit depozito miktarı
export const DEPOSIT_AMOUNT = 1000

interface TimeSlot {
  time: string
  available: boolean
  id?: string
}

interface AvailableDate {
  date: number
  hasSlots: boolean
}

interface LawyerService {
  name: string
  price: number
}

export interface LawyerProfile {
  id: string
  name: string
  profile_image?: string
  specialization: string
  bar_association: string
  university: string
  experience: number
  location: string
  consultation_type: string
  price: number
  bio?: string
  status: string
  // Location map props
  work_mode?: 'office' | 'online' | 'hybrid'
  address_city?: string
  address_district?: string
  office_lat?: number | null
  office_lng?: number | null
  address_full?: string
}

export interface AppointmentSchedulerProps {
  lawyer: LawyerProfile
  services?: LawyerService[]
  availableDates: AvailableDate[]
  timeSlots: TimeSlot[]
  onDateSelect?: (date: Date) => void
  onTimeSelect?: (time: string, slotId?: string) => void
  onMonthChange?: (date: Date) => void
  onConfirmBooking?: (selectedDate: Date, selectedTime: string, selectedService: LawyerService, notes: string, depositAmount: number, consultationType: 'online' | 'office') => void
  onClose?: () => void
  currentMonth?: Date
  isLoading?: boolean
  clientBalance?: number
}

const defaultServices: LawyerService[] = [
  { name: "Danışmanlık", price: 2000 },
  { name: "Dava Takibi", price: 5000 },
  { name: "Sözleşme İncelemesi", price: 1500 },
  { name: "Hukuki Görüş", price: 1000 }
]

export function AppointmentScheduler({
  lawyer,
  services = defaultServices,
  availableDates,
  timeSlots,
  onDateSelect,
  onTimeSelect,
  onMonthChange,
  onConfirmBooking,
  onClose,
  currentMonth: externalMonth,
  isLoading = false,
  clientBalance = 0,
}: AppointmentSchedulerProps) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  // Maximum 3 ay ileri limit
  const maxDate = addMonths(today, 3)
  
  // Ensure services is never empty - use defaultServices as fallback
  const safeServices = services && services.length > 0 ? services : defaultServices
  
  const [currentMonth, setCurrentMonth] = useState(externalMonth || now)
  const [selectedDate, setSelectedDate] = useState<number | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [selectedSlotId, setSelectedSlotId] = useState<string | undefined>()
  const [selectedService, setSelectedService] = useState(safeServices[0])
  const [timeFormat, setTimeFormat] = useState<"12h" | "24h">("24h")
  const [notes, setNotes] = useState("")
  const [showDepositModal, setShowDepositModal] = useState(false)
  const [selectedConsultationType, setSelectedConsultationType] = useState<'online' | 'office'>(
    lawyer.consultation_type === 'office' ? 'office' : 'online'
  )
  
  // Update selectedService when services change
  useEffect(() => {
    if (safeServices.length > 0 && (!selectedService || !safeServices.find(s => s.name === selectedService.name))) {
      setSelectedService(safeServices[0])
    }
  }, [safeServices])

  const monthNames = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ]

  const dayNames = ["PZR", "PZT", "SAL", "ÇAR", "PER", "CUM", "CMT"]

  const daysInMonth = getDaysInMonth(currentMonth)
  const firstDayOfMonth = getDay(startOfMonth(currentMonth))

  // Önceki aya geçiş kontrolü - bugünden öncesine gidemez
  const canGoPrevMonth = useMemo(() => {
    const prevMonth = subMonths(currentMonth, 1)
    const prevMonthEnd = new Date(prevMonth.getFullYear(), prevMonth.getMonth() + 1, 0)
    return !isBefore(prevMonthEnd, today)
  }, [currentMonth, today])

  // Sonraki aya geçiş kontrolü - maks 3 ay
  const canGoNextMonth = useMemo(() => {
    const nextMonth = addMonths(currentMonth, 1)
    return isBefore(nextMonth, maxDate) || isSameMonth(nextMonth, maxDate)
  }, [currentMonth, maxDate])

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return
    const newMonth = subMonths(currentMonth, 1)
    setCurrentMonth(newMonth)
    setSelectedDate(null)
    setSelectedTime(null)
    onMonthChange?.(newMonth)
  }

  const handleNextMonth = () => {
    if (!canGoNextMonth) return
    const newMonth = addMonths(currentMonth, 1)
    setCurrentMonth(newMonth)
    setSelectedDate(null)
    setSelectedTime(null)
    onMonthChange?.(newMonth)
  }

  const handleDateClick = (date: number) => {
    const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), date)
    const isAvailable = availableDates.find((d) => d.date === date && d.hasSlots)
    const isPast = isBefore(clickedDate, today)
    const isTooFar = isAfter(clickedDate, maxDate)
    
    if (isAvailable && !isPast && !isTooFar) {
      setSelectedDate(date)
      setSelectedTime(null)
      onDateSelect?.(clickedDate)
    }
  }

  const handleTimeClick = (time: string, slotId?: string) => {
    setSelectedTime(time)
    setSelectedSlotId(slotId)
    onTimeSelect?.(time, slotId)
  }

  const handleConfirmClick = () => {
    // Depozito modalını göster
    setShowDepositModal(true)
  }

  const handleDepositConfirm = () => {
    if (selectedDate && selectedTime) {
      const selectedFullDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), selectedDate)
      const consultationType = lawyer.consultation_type === 'both' ? selectedConsultationType : (lawyer.consultation_type === 'office' ? 'office' : 'online')
      onConfirmBooking?.(selectedFullDate, selectedTime, selectedService, notes, DEPOSIT_AMOUNT, consultationType)
      setShowDepositModal(false)
    }
  }

  const calendarDays: (number | null)[] = []
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null)
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i)
  }

  const getSelectedDayName = () => {
    if (!selectedDate) return ""
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), selectedDate)
    return format(date, "EEE", { locale: tr })
  }

  const getSelectedDateFormatted = () => {
    if (!selectedDate) return ""
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), selectedDate)
    return format(date, "d MMMM", { locale: tr })
  }

  const formatTime = (time: string) => {
    if (timeFormat === "24h") return time

    const [hours, minutes] = time.split(":")
    const hour = Number.parseInt(hours)
    const ampm = hour >= 12 ? "ÖS" : "ÖÖ"
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  const getConsultationTypeLabel = (type: string) => {
    switch (type) {
      case 'online':
      case 'Online Görüşme':
        return { label: 'Online Görüşme', icon: Video }
      case 'office':
      case 'Yalnızca Ofiste':
        return { label: 'Ofis Görüşmesi', icon: Building2 }
      case 'both':
      case 'Her İkisi':
        return { label: 'Online & Ofis', icon: Video }
      default:
        return { label: type, icon: Video }
    }
  }

  const consultationType = getConsultationTypeLabel(lawyer.consultation_type)
  const ConsultationIcon = consultationType.icon

  // Kalan ücret hesaplama
  const remainingAmount = selectedService ? Math.max(0, selectedService.price - DEPOSIT_AMOUNT) : 0

  // Location map state
  const [isMapOpen, setIsMapOpen] = useState(false)
  const showLocation = lawyer.work_mode !== 'online'
  const hasMapLocation = lawyer.office_lat && lawyer.office_lng

  // Format location display as İl/İlçe
  const displayLocation = lawyer.address_city && lawyer.address_district 
    ? `${lawyer.address_city}/${lawyer.address_district}`
    : lawyer.location

  return (
    <>
      <div className="flex flex-col lg:flex-row w-full max-w-5xl gap-0 rounded-xl border border-border bg-card overflow-hidden shadow-2xl">
        {/* Left Panel - Lawyer Profile Info */}
        <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-border bg-card p-6 space-y-5">
          {/* Close Button */}
          {onClose && (
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-muted rounded-full transition-colors lg:hidden"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
          
          {/* Lawyer Avatar & Name */}
          <div className="flex items-center gap-3">
            <VerifiedAvatar
              src={lawyer.profile_image}
              alt={lawyer.name}
              fallback={lawyer.name.split(' ').map(n => n[0]).join('')}
              isVerified={true}
              name={lawyer.name}
              size="md"
              className="border-2 border-primary/20"
            />
            <div>
              <h3 className="font-semibold text-foreground">{lawyer.name}</h3>
              <Badge 
                variant="secondary"
                className={cn(
                  "text-xs mt-1",
                  lawyer.status === 'available' 
                    ? 'bg-black text-white hover:bg-black/90' 
                    : ''
                )}
              >
                {lawyer.status === 'available' ? 'Müsait' : 'Yoğun'}
              </Badge>
            </div>
          </div>

          {/* Specialization Badge */}
          <div className="flex flex-wrap gap-1">
            <Badge variant="secondary" className="text-xs">
              {lawyer.specialization}
            </Badge>
          </div>

          {lawyer.bio && (
            <p className="text-sm text-muted-foreground line-clamp-2">{lawyer.bio}</p>
          )}

          {/* Lawyer Details */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="text-xs">{lawyer.experience} Yıl Deneyim</span>
            </div>

            {showLocation && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                {hasMapLocation ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">{displayLocation}</span>
                    <ShimmerButton
                      onClick={() => setIsMapOpen(true)}
                      shimmerColor="hsl(var(--primary))"
                      shimmerDuration="2s"
                      borderRadius="9999px"
                      shimmerSize="0.08em"
                      background="hsl(var(--primary))"
                      className="!px-1.5 !py-0 text-[10px] font-medium shadow-md hover:shadow-primary/25 h-[18px]"
                    >
                      <Navigation className="w-2.5 h-2.5 mr-0.5" />
                      Harita
                    </ShimmerButton>
                  </div>
                ) : (
                  <span className="text-xs">{displayLocation}</span>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 text-muted-foreground">
              <Scale className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="text-xs line-clamp-1">{lawyer.bar_association}</span>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <GraduationCap className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="text-xs line-clamp-1">{lawyer.university}</span>
            </div>

            <div className="flex items-center gap-2 text-muted-foreground">
              <ConsultationIcon className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="text-xs">{consultationType.label}</span>
            </div>
          </div>

          {/* Service Selection */}
          <div className="space-y-2 pt-2 border-t border-border">
            <label className="text-sm font-medium text-foreground">Hizmet Seçin</label>
            <div className="grid gap-2">
              {safeServices.map((service) => (
                <button
                  key={service.name}
                  onClick={() => setSelectedService(service)}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg border transition-all text-sm",
                    selectedService?.name === service.name
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border hover:border-primary/50 hover:bg-muted/50 text-foreground"
                  )}
                >
                  <span>{service.name}</span>
                  <span className="font-semibold text-primary">{service.price.toLocaleString('tr-TR')} TL</span>
                </button>
              ))}
            </div>
          </div>

          {/* Consultation Type Selection - Only for lawyers offering both */}
          {lawyer.consultation_type === 'both' && (
            <div className="space-y-2 pt-2 border-t border-border">
              <label className="text-sm font-medium text-foreground">Görüşme Türü</label>
              <div className="grid gap-2">
                <button
                  onClick={() => setSelectedConsultationType('online')}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-all text-sm",
                    selectedConsultationType === 'online'
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border hover:border-primary/50 hover:bg-muted/50 text-foreground"
                  )}
                >
                  <Video className="h-4 w-4" />
                  <div className="text-left">
                    <span className="font-medium">Online Görüşme</span>
                    <p className="text-xs text-muted-foreground">Video konferans ile</p>
                  </div>
                </button>
                <button
                  onClick={() => setSelectedConsultationType('office')}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-all text-sm",
                    selectedConsultationType === 'office'
                      ? "border-primary bg-primary/10 text-foreground"
                      : "border-border hover:border-primary/50 hover:bg-muted/50 text-foreground"
                  )}
                >
                  <Building2 className="h-4 w-4" />
                  <div className="text-left">
                    <span className="font-medium">Ofis Görüşmesi</span>
                    <p className="text-xs text-muted-foreground">Yüz yüze görüşme</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Bakiye Bilgisi */}
          {clientBalance > 0 && (
            <div className="pt-2 border-t border-border">
              <div className="flex items-center gap-2 text-sm">
                <Wallet className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">Bakiyeniz:</span>
                <span className="font-semibold text-primary">{clientBalance.toLocaleString('tr-TR')} TL</span>
              </div>
            </div>
          )}
        </div>

        {/* Center Panel - Calendar */}
        <div className="flex-1 p-4 md:p-6">
          <div className="space-y-4">
            {/* Month Navigation */}
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-foreground">
                {monthNames[currentMonth.getMonth()]} <span className="text-muted-foreground">{currentMonth.getFullYear()}</span>
              </h3>
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={cn("h-8 w-8", !canGoPrevMonth && "opacity-50 cursor-not-allowed")} 
                  onClick={handlePrevMonth}
                  disabled={!canGoPrevMonth}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={cn("h-8 w-8", !canGoNextMonth && "opacity-50 cursor-not-allowed")} 
                  onClick={handleNextMonth}
                  disabled={!canGoNextMonth}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* 3 Aylık Limit Bilgisi */}
            <p className="text-xs text-muted-foreground">
              Randevular en fazla 3 ay sonrasına alınabilir.
            </p>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {/* Day Headers */}
              {dayNames.map((day) => (
                <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
                  {day}
                </div>
              ))}

              {/* Calendar Days */}
              {calendarDays.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} />
                }

                const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
                const isAvailable = availableDates.find((d) => d.date === day && d.hasSlots)
                const isSelected = day === selectedDate
                const hasIndicator = isAvailable && !isSelected
                const isPast = isBefore(clickedDate, today)
                const isTooFar = isAfter(clickedDate, maxDate)
                const isDisabled = !isAvailable || isPast || isTooFar

                return (
                  <button
                    key={day}
                    onClick={() => !isDisabled && handleDateClick(day)}
                    disabled={isDisabled}
                    className={cn(
                      "relative h-12 rounded-lg text-sm font-medium transition-all duration-200",
                      "hover:scale-105 active:scale-95",
                      isSelected && "bg-primary text-primary-foreground shadow-lg scale-105",
                      !isSelected && isAvailable && !isPast && !isTooFar && "bg-secondary/50 text-foreground hover:bg-secondary",
                      isDisabled && "text-muted-foreground/40 cursor-not-allowed",
                    )}
                  >
                    {day}
                    {hasIndicator && !isPast && !isTooFar && (
                      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-primary" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Panel - Time Slots */}
        <div className="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-border bg-card p-6 flex flex-col">
          {selectedDate ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm">
                  <span className="font-medium text-foreground">{getSelectedDayName()}</span>
                  <span className="text-muted-foreground">, {getSelectedDateFormatted()}</span>
                </div>
                <div className="flex gap-1 rounded-lg bg-secondary p-1">
                  <button
                    onClick={() => setTimeFormat("12h")}
                    className={cn(
                      "px-2 py-1 text-xs font-medium rounded transition-colors",
                      timeFormat === "12h" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    12h
                  </button>
                  <button
                    onClick={() => setTimeFormat("24h")}
                    className={cn(
                      "px-2 py-1 text-xs font-medium rounded transition-colors",
                      timeFormat === "24h" ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    24h
                  </button>
                </div>
              </div>

              {/* Time Slots */}
              {isLoading ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : timeSlots.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                  <Clock className="h-12 w-12 text-muted-foreground/50 mb-3" />
                  <p className="text-sm text-muted-foreground">Bu tarih için müsait saat bulunmuyor.</p>
                </div>
              ) : (
                <div className="space-y-2 overflow-y-auto pr-2 scrollbar-thin max-h-[300px] lg:max-h-[350px]">
                  {timeSlots.map((slot) => {
                    const isSelected = slot.time === selectedTime
                    return (
                      <button
                        key={slot.time}
                        onClick={() => slot.available && handleTimeClick(slot.time, slot.id)}
                        disabled={!slot.available}
                        className={cn(
                          "w-full py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200",
                          "hover:scale-[1.02] active:scale-[0.98]",
                          isSelected && "bg-primary text-primary-foreground shadow-lg scale-[1.02]",
                          !isSelected && slot.available && "bg-secondary/50 text-foreground hover:bg-secondary",
                          !slot.available && "text-muted-foreground/40 cursor-not-allowed line-through",
                        )}
                      >
                        {formatTime(slot.time)}
                      </button>
                    )
                  })}
                </div>
              )}

              {/* Notes Input */}
              {selectedTime && (
                <div className="mt-4 pt-4 border-t border-border space-y-3">
                  <label className="text-sm font-medium text-foreground">Notlar (isteğe bağlı)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Randevu hakkında notlarınız..."
                    className="w-full p-3 text-sm rounded-lg border border-border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
                    rows={2}
                  />
                </div>
              )}

              {/* Confirm Button */}
              {selectedTime && selectedService && (
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Hizmet Ücreti</span>
                      <span className="text-sm font-medium text-foreground">{selectedService.price.toLocaleString('tr-TR')} TL</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Görüşme Türü</span>
                      <span className="text-sm font-medium text-foreground flex items-center gap-1">
                        {(lawyer.consultation_type === 'both' ? selectedConsultationType : lawyer.consultation_type) === 'online' ? (
                          <>
                            <Video className="h-3 w-3" />
                            Online
                          </>
                        ) : (
                          <>
                            <Building2 className="h-3 w-3" />
                            Ofis
                          </>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Depozito (Ön Ödeme)</span>
                      <span className="text-sm font-semibold text-primary">{DEPOSIT_AMOUNT.toLocaleString('tr-TR')} TL</span>
                    </div>
                  </div>
                  <Button 
                    onClick={handleConfirmClick} 
                    className="w-full"
                    size="lg"
                  >
                    Randevu Oluştur
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <Globe className="h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-sm text-muted-foreground">Müsait saatleri görmek için<br />bir tarih seçin</p>
            </div>
          )}
        </div>
      </div>

      {/* Depozito Onay Modalı */}
      <Dialog open={showDepositModal} onOpenChange={setShowDepositModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Depozito Ödemesi Gerekli
            </DialogTitle>
            <DialogDescription className="space-y-4 pt-4">
              <p>
                Randevunuzu oluşturmak için <span className="font-semibold text-primary">{DEPOSIT_AMOUNT.toLocaleString('tr-TR')} TL</span> depozito ödemeniz gerekmektedir.
              </p>
              
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Hizmet:</span>
                  <span className="font-medium">{selectedService?.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Görüşme Türü:</span>
                  <span className="font-medium flex items-center gap-1">
                    {(lawyer.consultation_type === 'both' ? selectedConsultationType : lawyer.consultation_type) === 'online' ? (
                      <>
                        <Video className="h-3 w-3" />
                        Online Görüşme
                      </>
                    ) : (
                      <>
                        <Building2 className="h-3 w-3" />
                        Ofis Görüşmesi
                      </>
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Toplam Ücret:</span>
                  <span className="font-medium">{selectedService?.price.toLocaleString('tr-TR')} TL</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Depozito:</span>
                  <span className="font-semibold text-primary">-{DEPOSIT_AMOUNT.toLocaleString('tr-TR')} TL</span>
                </div>
                <hr className="border-border" />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Seans Sonrası Kalan:</span>
                  <span className="font-semibold">{remainingAmount.toLocaleString('tr-TR')} TL</span>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <p className="text-xs text-blue-800 dark:text-blue-300">
                  <strong>Not:</strong> Depozito ücreti, seans tamamlandıktan sonra toplam hizmet bedelinden düşülecektir. Avukat randevuyu reddetmesi durumunda ücret bakiyenize iade edilir veya başka bir avukata başvurabilirsiniz.
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowDepositModal(false)}>
              İptal
            </Button>
            <Button onClick={handleDepositConfirm}>
              <Wallet className="h-4 w-4 mr-2" />
              {DEPOSIT_AMOUNT.toLocaleString('tr-TR')} TL Öde ve Devam Et
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Location Map Modal */}
      {hasMapLocation && (
        <Suspense fallback={null}>
          <LocationMapModal
            isOpen={isMapOpen}
            onClose={() => setIsMapOpen(false)}
            lawyerName={lawyer.name}
            officeLat={lawyer.office_lat!}
            officeLng={lawyer.office_lng!}
            addressText={lawyer.address_full || displayLocation}
          />
        </Suspense>
      )}
    </>
  )
}
