package com.dccove.backend.service.impl;

import com.dccove.backend.constant.ExceptionErrorCode;
import com.dccove.backend.constant.RoleTypeEnum;
import com.dccove.backend.dto.request.*;
import com.dccove.backend.dto.response.StoreBusinessHourQueryResponseDTO;
import com.dccove.backend.dto.response.StoreBusinessHoursInUpcomingDaysQueryResponseDTO;
import com.dccove.backend.dto.response.StoreQueryResponseDTO;
import com.dccove.backend.dto.response.StoreSchedulePickupQueryResponseDTO;
import com.dccove.backend.entity.*;
import com.dccove.backend.handler.ApiException;
import com.dccove.backend.handler.RequestContext;
import com.dccove.backend.helper.*;
import com.dccove.backend.mapper.ItemMapper;
import com.dccove.backend.mapper.StoreMapper;
import com.dccove.backend.repository.DeliveryRepository;
import com.dccove.backend.repository.OperatorRepository;
import com.dccove.backend.repository.StoreRepository;
import com.dccove.backend.service.StoreService;
import com.dccove.backend.util.PasswordValidatorUtil;
import com.dccove.backend.util.RandomLetterGeneratorUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.ibm.icu.text.Transliterator;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.dccove.backend.constant.AppConstants.*;

@Service
@Slf4j
public class StoreServiceImpl implements StoreService {

    private final StoreRepository storeRepository;
    private final StoreMapper storeMapper;
    private final PasswordEncoder passwordEncoder;
    private final OperatorRepository operatorRepository;
    private final SupportedCountriesHelper supportedCountriesHelper;
    private final StripeHelper stripeHelper;
    private final StoreHelper storeHelper;
    private final WebsiteVisitHelper websiteVisitHelper;
    private final RequestContext requestContext;
    private final DeliveryRepository deliveryRepository;
    private final ItemHelper itemHelper;
    private final ItemMapper itemMapper;
    private static final ThreadLocal<Transliterator> TRANSLITERATOR = ThreadLocal.withInitial(() ->
            Transliterator.getInstance("Any-Latin; Latin-ASCII"));

    public StoreServiceImpl(StoreRepository storeRepository, StoreMapper storeMapper,
                            PasswordEncoder passwordEncoder, OperatorRepository operatorRepository,
                            SupportedCountriesHelper supportedCountriesHelper, StripeHelper stripeHelper,
                            StoreHelper storeHelper, WebsiteVisitHelper websiteVisitHelper,
                            RequestContext requestContext, DeliveryRepository deliveryRepository,
                            ItemHelper itemHelper, ItemMapper itemMapper) {
        this.storeRepository = storeRepository;
        this.storeMapper = storeMapper;
        this.passwordEncoder = passwordEncoder;
        this.operatorRepository = operatorRepository;
        this.supportedCountriesHelper = supportedCountriesHelper;
        this.stripeHelper = stripeHelper;
        this.storeHelper = storeHelper;
        this.websiteVisitHelper = websiteVisitHelper;
        this.requestContext = requestContext;
        this.deliveryRepository = deliveryRepository;
        this.itemHelper = itemHelper;
        this.itemMapper = itemMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public StoreEntity addStore(StoreRegistrationFourthStepRequestDTO storeRegistrationFourthStepRequestDTO,
                                StoreRegistrationSessionEntity storeRegistrationSessionEntity) {
        checkEmailExists(storeRegistrationSessionEntity.getEmail());
        String password = storeRegistrationFourthStepRequestDTO.getPassword();
        if (!PasswordValidatorUtil.isValid(password)) {
            throw new ApiException(ExceptionErrorCode.INVALID_PASSWORD.getCode(),
                    ExceptionErrorCode.INVALID_PASSWORD.getMessage());
        }
        StoreEntity storeEntity = new StoreEntity();
        storeEntity.setLocale(storeRegistrationSessionEntity.getLocale());
        storeEntity.setName(storeRegistrationSessionEntity.getStoreName());
        SupportedCountryEntity supportedCountryEntity = supportedCountriesHelper
                .fetchSupportedCountryEntity(storeRegistrationSessionEntity.getAddress().getCountry());
        if (supportedCountryEntity == null) {
            throw new ApiException(ExceptionErrorCode.COUNTRY_NOT_SUPPORTED.getCode(),
                    ExceptionErrorCode.COUNTRY_NOT_SUPPORTED.getMessage());
        }
        storeEntity.setCurrency(supportedCountryEntity.getCurrency());
        storeEntity.setPhone(storeRegistrationFourthStepRequestDTO.getStorePhone());
        storeEntity.setTimeZone(storeRegistrationFourthStepRequestDTO.getStoreTimeZone());
        storeEntity.setIsAcceptingOrder(Boolean.TRUE);

        storeEntity.setThemeId("NEXT");
        storeEntity.setThemePrimaryColor("#1677ff");
        storeEntity.setThemeFontFamily("'Public Sans', sans-serif");

        storeEntity.setTaxRate(storeRegistrationFourthStepRequestDTO.getTaxRate());
        storeEntity.setAddress(storeRegistrationSessionEntity.getAddress());
        storeEntity.setDccoveStoreName(generateDccoveStoreName(storeEntity, supportedCountryEntity));

        OperatorEntity operatorEntity = new OperatorEntity();
        operatorEntity.setFirstName(storeRegistrationFourthStepRequestDTO.getFirstName());
        operatorEntity.setLastName(storeRegistrationFourthStepRequestDTO.getLastName());
        operatorEntity.setEmail(storeRegistrationSessionEntity.getEmail());
        operatorEntity.setPassword(passwordEncoder.encode(password));
        operatorEntity.setPhone("");
        operatorEntity.setLocale(storeRegistrationSessionEntity.getLocale());
        operatorEntity.setRole(RoleTypeEnum.ADMIN.name());
        OperatorSetPasswordSessionEntity operatorSetPasswordSessionEntity = new OperatorSetPasswordSessionEntity();
        operatorSetPasswordSessionEntity.setOperator(operatorEntity);
        operatorEntity.setOperatorSetPasswordSession(operatorSetPasswordSessionEntity);
        operatorEntity.setStore(storeEntity);
        storeEntity.getOperators().add(operatorEntity);

        storeEntity.setStripeConnectedAccountId(stripeHelper.createStripeConnectedAccount(storeEntity,
                storeRegistrationSessionEntity.getEmail(), supportedCountryEntity.getCountryCode(),
                supportedCountryEntity.getRegionCode()));

        StoreOrderCounterEntity storeOrderCounterEntity = new StoreOrderCounterEntity();
        storeOrderCounterEntity.setStore(storeEntity);
        storeOrderCounterEntity.setNextOrderNumber(1000L);
        storeEntity.setOrderCounter(storeOrderCounterEntity);

        return storeRepository.saveAndFlush(storeEntity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Boolean updateStore(StoreModifyRequestDTO storeModifyRequestDTO) {
        StoreEntity storeEntity = storeHelper.fetchStoreEntity(storeModifyRequestDTO.getStoreId());
        List<StoreBusinessHourAddRequestDTO> businessHours = storeModifyRequestDTO.getBusinessHours();
        validateBusinessHours(businessHours);
        if (businessHours != null) {
            List<BusinessHourEntity> todayBusinessHours = getBusinessHoursForToday(storeEntity);
            if ((todayBusinessHours != null && !todayBusinessHours.isEmpty())
                    && isBusinessHourChangeWithinNextTwoHours(storeEntity.getTimeZone(), businessHours)) {
                throw new ApiException(
                        ExceptionErrorCode.BUSINESS_HOURS_CHANGE_WITHIN_TWO_HOURS.getCode(),
                        ExceptionErrorCode.BUSINESS_HOURS_CHANGE_WITHIN_TWO_HOURS.getMessage()
                );
            }
            List<DeliveryEntity> deliveries = deliveryRepository
                    .findScheduledPickupOrDeliveriesByStoreId(storeEntity.getId(), LocalDateTime.now(ZoneOffset.UTC));
            for (DeliveryEntity delivery : deliveries) {
                boolean scheduledTimeIsNotWithinBusinessHours = isNotWithinBusinessHours(delivery.getScheduledDateTime(),
                        storeEntity.getTimeZone(), businessHours);
                if (scheduledTimeIsNotWithinBusinessHours) {
                    throw new ApiException(ExceptionErrorCode.SCHEDULED_ORDERS_AFFECTED_BY_NEW_BUSINESS_HOURS.getCode(),
                            ExceptionErrorCode.SCHEDULED_ORDERS_AFFECTED_BY_NEW_BUSINESS_HOURS.getMessage());
                }
            }
        }
        storeMapper.updateFromDto(storeModifyRequestDTO, storeEntity);
        updateBusinessHours(storeEntity, storeModifyRequestDTO.getBusinessHours());
        storeRepository.saveAndFlush(storeEntity);
        return Boolean.TRUE;
    }

    @Override
    @Transactional(readOnly = true)
    public StoreQueryResponseDTO queryStore(BaseRequestDTO baseRequestDTO) {
        StoreEntity storeEntity = storeHelper.fetchStoreEntity(baseRequestDTO.getStoreId());
        return storeMapper.toDto(storeEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public StoreQueryResponseDTO queryByDcCoveStoreName(
            StoreQueryByDccoveStoreNameRequestDTO storeQueryByDccoveStoreNameRequestDTO) {
        StoreEntity storeEntity = storeRepository.findByDccoveStoreNameIgnoreCase(
                storeQueryByDccoveStoreNameRequestDTO.getDccoveStoreName()).orElseThrow(() ->
                new ApiException(ExceptionErrorCode.STORE_NOT_FOUND.getCode(),
                        ExceptionErrorCode.STORE_NOT_FOUND.getMessage())
        );
        websiteVisitHelper.saveWebsiteVisitAsync(storeEntity, requestContext.getClientIpAddress());
        StoreQueryResponseDTO storeQueryResponseDTO = storeMapper.toDto(storeEntity);
        storeQueryResponseDTO.setItems(itemHelper.groupItemsByCategory(itemMapper.toDtoList(storeEntity.getItems()),
                storeEntity.getLocale()));
        SupportedCountryEntity supportedCountryEntity = supportedCountriesHelper.fetchSupportedCountryEntity(
                storeQueryResponseDTO.getAddress().getCountry());
        storeQueryResponseDTO.setRegionCode(supportedCountryEntity.getRegionCode());
        storeQueryResponseDTO.setCountryCode(supportedCountryEntity.getCountryCode());
        return storeQueryResponseDTO;
    }

    @Override
    @Transactional(readOnly = true)
    public StoreSchedulePickupQueryResponseDTO queryBusinessHoursInUpcomingDays(
            BaseStoreRequestDTO baseStoreRequestDTO) {
        StoreEntity store = storeHelper.fetchStoreEntity(baseStoreRequestDTO.getStoreId());
        ZoneId zoneId = ZoneId.of(store.getTimeZone());
        LocalDateTime now = LocalDateTime.now(zoneId);
        Map<DayOfWeek, List<BusinessHourEntity>> businessHourMap = buildBusinessHourMap(store.getBusinessHours());
        List<StoreBusinessHoursInUpcomingDaysQueryResponseDTO> upcomingHours = new ArrayList<>(7);
        boolean canScheduleImmediately = false;
        for (int i = 0; i < 7; i++) {
            LocalDateTime date = now.plusDays(i);
            List<BusinessHourEntity> businessHours = businessHourMap.get(date.getDayOfWeek());
            if (businessHours == null || businessHours.isEmpty()) {
                continue;
            }
            boolean isToday = i == 0;
            StoreBusinessHoursInUpcomingDaysQueryResponseDTO dto = buildDtoForDate(date, now, businessHours, isToday);
            upcomingHours.add(dto);
            if (isToday) {
                LocalTime nowTime = now.toLocalTime();
                for (BusinessHourEntity businessHour : businessHours) {
                    if (businessHour.getOpenTime() == null || businessHour.getCloseTime() == null) {
                        continue;
                    }
                    LocalTime effectiveOpen = LocalTime.parse(businessHour.getOpenTime(), TIME_FORMATTER).plusMinutes(STORE_MINIMUM_MINUTES_AFTER_OPENING);
                    LocalTime effectiveClose = LocalTime.parse(businessHour.getCloseTime(), TIME_FORMATTER).minusMinutes(STORE_MINIMUM_MINUTES_BEFORE_CLOSING);
                    if (nowTime.isAfter(effectiveOpen) && nowTime.isBefore(effectiveClose)) {
                        canScheduleImmediately = true;
                        break;
                    }
                }
            }
        }
        StoreSchedulePickupQueryResponseDTO result = new StoreSchedulePickupQueryResponseDTO();
        result.setBusinessHoursInUpcomingDays(upcomingHours);
        result.setCanScheduleImmediately(canScheduleImmediately);
        return result;
    }

    private String generateDccoveStoreName(StoreEntity storeEntity, SupportedCountryEntity supportedCountryEntity) {
        String baseName;
        try {
            baseName = TRANSLITERATOR.get().transliterate(storeEntity.getName());
        } catch (Exception e) {
            baseName = generateSixLetterRandomName();
        }
        if (baseName == null || baseName.isBlank()) {
            baseName = generateSixLetterRandomName();
        }
        baseName = baseName
                .toLowerCase(Locale.ROOT)
                .trim()
                .replaceAll("\\s+", "-")      // spaces -> -
                .replaceAll("[^a-z0-9-]", "") // remove everything except letters, digits and -
                .replaceAll("-{2,}", "-")     // multiple hyphens -> one
                .replaceAll("^-|-$", "");     // trim hyphens
        baseName = baseName.isBlank() ? generateSixLetterRandomName() : baseName;
        StringBuilder name = new StringBuilder(baseName);
        List<String> options = new ArrayList<>();
        if (storeEntity.getAddress() != null) {
            try {
                options.add(supportedCountryEntity.getCountryCode());
                options.add(supportedCountryEntity.getName().replaceAll("\\s+", "-"));
                options.add(TRANSLITERATOR.get().transliterate(
                        storeEntity.getAddress().getCity().replaceAll("\\s+", "-")));
                options.add(TRANSLITERATOR.get().transliterate(
                        storeEntity.getAddress().getState().replaceAll("\\s+", "-")));
            } catch (Exception e) {
                log.error("Failed to transliterate name", e);
            }
        }
        while (storeRepository.existsByDccoveStoreNameIgnoreCaseIncludingDeleted(name.toString()) && !options.isEmpty()) {
            name = new StringBuilder(baseName);
            name.append("-").append(options.removeFirst());
        }
        int attempt = 0;
        while (storeRepository.existsByDccoveStoreNameIgnoreCaseIncludingDeleted(name.toString())) {
            name = new StringBuilder(baseName);
            name.append("-").append(RandomLetterGeneratorUtil.generateRandomDigits(calculateSuffixLength(attempt), true));
            attempt++;
            if (attempt > 500) {
                throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage());
            }
        }
        return name.toString().toLowerCase(Locale.ROOT);
    }

    private String generateSixLetterRandomName() {
        return RandomLetterGeneratorUtil.generateRandomLetters(6, false, true);
    }

    private int calculateSuffixLength(int attempt) {
        if (attempt < 20) return 3;
        if (attempt < 35) return 4;
        if (attempt < 50) return 5;
        if (attempt < 100) return 6;
        if (attempt < 200) return 8;
        return 32;
    }

    private void checkEmailExists(String email) {
        if (operatorRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(ExceptionErrorCode.EMAIL_EXISTS.getCode(),
                    ExceptionErrorCode.EMAIL_EXISTS.getMessage());
        }
    }

    private Map<DayOfWeek, List<BusinessHourEntity>> buildBusinessHourMap(List<BusinessHourEntity> businessHours) {
        return businessHours.stream().collect(Collectors.groupingBy(businessHour ->
                        DayOfWeek.valueOf(businessHour.getDayOfWeek().toUpperCase()),
                        Collectors.collectingAndThen(Collectors.toList(), list -> {
                                    list.sort(Comparator.comparing(
                                            businessHour -> LocalTime.parse(
                                                    businessHour.getOpenTime(),
                                                    TIME_FORMATTER)));
                                    return list;
                        })));
    }

    private StoreBusinessHoursInUpcomingDaysQueryResponseDTO buildDtoForDate(LocalDateTime date, LocalDateTime now,
                                                                             List<BusinessHourEntity> businessHours,
                                                                             boolean isToday) {
        StoreBusinessHoursInUpcomingDaysQueryResponseDTO dto = new StoreBusinessHoursInUpcomingDaysQueryResponseDTO();
        dto.setDate(date.toLocalDate().format(DATE_FORMATTER));
        List<StoreBusinessHourQueryResponseDTO> responseHours = new ArrayList<>();
        for (BusinessHourEntity businessHour : businessHours) {
            if (businessHour.getOpenTime() == null || businessHour.getCloseTime() == null) {
                continue;
            }
            LocalTime openTime = LocalTime.parse(businessHour.getOpenTime(), TIME_FORMATTER);
            LocalTime closeTime = LocalTime.parse(businessHour.getCloseTime(), TIME_FORMATTER);
            StoreBusinessHourQueryResponseDTO hour = calculateOpenClose(now.toLocalTime(), openTime, closeTime, isToday);
            if (hour != null) {
                hour.setId(businessHour.getId());
                hour.setDayOfWeek(businessHour.getDayOfWeek());
                responseHours.add(hour);
            }
        }
        dto.setBusinessHours(responseHours);
        return dto;
    }

    private StoreBusinessHourQueryResponseDTO calculateOpenClose(LocalTime nowTime, LocalTime openTime, LocalTime closeTime,
            boolean isToday) {
        LocalTime effectiveOpenTime = openTime.plusMinutes(STORE_MINIMUM_MINUTES_AFTER_OPENING);
        if (isToday && nowTime.isAfter(effectiveOpenTime)) {
            effectiveOpenTime = calculateTimeInNextHour(nowTime);
        }
        LocalTime effectiveCloseTime = closeTime.minusMinutes(STORE_MINIMUM_MINUTES_BEFORE_CLOSING);
        if (effectiveOpenTime == null || effectiveCloseTime == null || effectiveOpenTime.isAfter(effectiveCloseTime)) {
            return null;
        }
        StoreBusinessHourQueryResponseDTO dto = new StoreBusinessHourQueryResponseDTO();
        dto.setOpenTime(effectiveOpenTime.format(TIME_FORMATTER));
        dto.setCloseTime(effectiveCloseTime.format(TIME_FORMATTER));
        return dto;
    }

    private LocalTime calculateTimeInNextHour(LocalTime time) {
        if (time.getHour() == 23 && time.getMinute() >= 30) {
            return null;
        }
        int minute = time.getMinute();
        int nextMinute = (minute >= 30) ? 0 : 30;
        int nextHour = (minute >= 30) ? (time.getHour() + 1) % 24 : time.getHour();
        return LocalTime.of(nextHour, nextMinute);
    }

    private void validateBusinessHours(List<StoreBusinessHourAddRequestDTO> businessHours) {
        if (businessHours == null || businessHours.isEmpty()) {
            return;
        }
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("HH:mm");
        Map<String, List<LocalTime[]>> dayRanges = new HashMap<>();
        for (StoreBusinessHourAddRequestDTO businessHour : businessHours) {
            String dayOfWeek = businessHour.getDayOfWeek();
            if (dayOfWeek == null || !dayOfWeek.equals(dayOfWeek.toUpperCase())) {
                throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - dayOfWeek must be uppercase");
            }
            if (businessHour.getOpenTime() == null || businessHour.getCloseTime() == null) {
                throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() +
                                " - Open time and close time are required when store is open");
            }
            LocalTime openTime;
            LocalTime closeTime;
            try {
                openTime = LocalTime.parse(businessHour.getOpenTime(), formatter);
                closeTime = LocalTime.parse(businessHour.getCloseTime(), formatter);
            } catch (DateTimeParseException e) {
                throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + " - Business hours must use HH:mm format");
            }
            // Start time must be before end time
            if (!openTime.isBefore(closeTime)) {
                throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                        ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + "Open time must be before close time for " + dayOfWeek);
            }
            dayRanges.computeIfAbsent(dayOfWeek, k -> new ArrayList<>())
                    .add(new LocalTime[]{openTime, closeTime});
        }

        // Check overlapping ranges within the same day
        for (Map.Entry<String, List<LocalTime[]>> entry : dayRanges.entrySet()) {
            List<LocalTime[]> ranges = entry.getValue();
            ranges.sort(Comparator.comparing(range -> range[0]));
            for (int i = 0; i < ranges.size() - 1; i++) {
                LocalTime[] current = ranges.get(i);
                LocalTime[] next = ranges.get(i + 1);
                if (current[1].isAfter(next[0])) {
                    throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                            ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() + "Business hours overlap on " + entry.getKey());
                }
            }
        }
    }

    private void updateBusinessHours(StoreEntity storeEntity, List<StoreBusinessHourAddRequestDTO> storeBusinessHourAddRequestDTOS) {
        if (storeBusinessHourAddRequestDTOS == null) {
            return;
        }
        Map<String, BusinessHourEntity> existing = storeEntity.getBusinessHours().stream().collect(Collectors.toMap(
                BusinessHourEntity::getId,
                Function.identity()));
        List<BusinessHourEntity> merged = new ArrayList<>();
        for (StoreBusinessHourAddRequestDTO dto : storeBusinessHourAddRequestDTOS) {
            BusinessHourEntity entity;
            if (dto.getId() != null) {
                entity = existing.remove(dto.getId());
                if (entity == null) {
                    throw new ApiException(ExceptionErrorCode.ILLEGAL_ARGUMENT.getCode(),
                            ExceptionErrorCode.ILLEGAL_ARGUMENT.getMessage() +  " - Business hour not found: " + dto.getId()
                    );
                }
                storeMapper.updateFromBusinessHourDto(dto, entity);
            } else {
                entity = storeMapper.toBusinessHourEntity(dto);
                entity.setStore(storeEntity);
            }
            merged.add(entity);
        }
        storeEntity.getBusinessHours().clear();
        storeEntity.getBusinessHours().addAll(merged);
    }

    private boolean isBusinessHourChangeWithinNextTwoHours(String timezone, List<StoreBusinessHourAddRequestDTO> businessHours) {
        if (businessHours == null || businessHours.isEmpty()) {
            return true;
        }
        ZoneId zoneId = ZoneId.of(timezone);
        ZonedDateTime now = ZonedDateTime.now(zoneId);
        ZonedDateTime twoHoursFromNow = now.plusHours(2);
        DayOfWeek today = now.getDayOfWeek();
        return businessHours.stream()
                .filter(hour -> hour.getDayOfWeek() != null)
                .filter(hour -> hour.getDayOfWeek().equalsIgnoreCase(today.name()))
                .anyMatch(hour -> {
                    LocalDate todayDate = now.toLocalDate();
                    ZonedDateTime openDateTime = ZonedDateTime.of(todayDate, LocalTime.parse(hour.getOpenTime()),
                            zoneId
                    );
                    ZonedDateTime closeDateTime = ZonedDateTime.of(todayDate, LocalTime.parse(hour.getCloseTime()),
                            zoneId
                    );
                    return (!openDateTime.isBefore(now) && !openDateTime.isAfter(twoHoursFromNow))
                            || (!closeDateTime.isBefore(now) && !closeDateTime.isAfter(twoHoursFromNow));
                });
    }

    private List<BusinessHourEntity> getBusinessHoursForToday(StoreEntity storeEntity) {
        if (storeEntity == null
                || storeEntity.getBusinessHours() == null
                || storeEntity.getBusinessHours().isEmpty()) {
            return Collections.emptyList();
        }

        ZoneId timeZone = ZoneId.of(storeEntity.getTimeZone());
        DayOfWeek today = ZonedDateTime.now(timeZone).getDayOfWeek();

        return storeEntity.getBusinessHours().stream()
                .filter(businessHour ->
                        today.name().equalsIgnoreCase(businessHour.getDayOfWeek()))
                .toList();
    }

    private boolean isNotWithinBusinessHours(LocalDateTime scheduledDateTimeUtc, String timezone,
            List<StoreBusinessHourAddRequestDTO> businessHours) {
        if (businessHours == null || businessHours.isEmpty()) {
            return true;
        }
        ZonedDateTime scheduledDateTimeInStoreTimeZone = scheduledDateTimeUtc
                .atZone(ZoneOffset.UTC)
                .withZoneSameInstant(ZoneId.of(timezone));
        DayOfWeek dayOfWeek = scheduledDateTimeInStoreTimeZone.getDayOfWeek();
        LocalTime scheduledTime = scheduledDateTimeInStoreTimeZone.toLocalTime();
        return businessHours.stream()
                .filter(hour -> hour.getDayOfWeek().equalsIgnoreCase(dayOfWeek.name()))
                .noneMatch(hour -> {
                    LocalTime openTime = LocalTime.parse(hour.getOpenTime());
                    LocalTime closeTime = LocalTime.parse(hour.getCloseTime());
                    return !scheduledTime.isBefore(openTime) && scheduledTime.isBefore(closeTime);
                });
    }
}
