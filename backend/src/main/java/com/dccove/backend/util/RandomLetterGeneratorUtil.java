package com.dccove.backend.util;

import java.security.SecureRandom;
import java.util.concurrent.ThreadLocalRandom;

public class RandomLetterGeneratorUtil {

    private static final ThreadLocal<SecureRandom> secureRandomThreadLocal =
            ThreadLocal.withInitial(SecureRandom::new);

    private static final String LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final String LETTERS_AND_NUMBERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

    public static String generateRandomLetters(int length, boolean includeNumbers, boolean lowerCase) {
        if (length <= 0) {
            throw new IllegalArgumentException("Invalid parameter");
        }
        String output = "";
        String letters = (includeNumbers) ? LETTERS_AND_NUMBERS : LETTERS;
        int lettersLength = letters.length();
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(letters.charAt(ThreadLocalRandom.current().nextInt(lettersLength)));
        }
        output = sb.toString();
        if (lowerCase) {
            output = output.toLowerCase();
        }
        return output;
    }

    public static String generateRandomDigits(int length, boolean excludeZeros) {
        if (length <= 0) {
            throw new IllegalArgumentException("Invalid parameter");
        }
        StringBuilder sb = new StringBuilder(length);
        ThreadLocalRandom random = ThreadLocalRandom.current();
        for (int i = 0; i < length; i++) {
            if (excludeZeros) {
                sb.append(random.nextInt(1, 10)); // 1-9
            } else {
                sb.append(random.nextInt(10)); // 0-9
            }
        }
        return sb.toString();
    }

    public static String generateRandomDigitsSeparatedWithHyphen(int length, boolean excludeZeros) {
        if (length <= 0 || length % 2 != 0) {
            throw new IllegalArgumentException("Invalid parameter");
        }
        String firstSet = generateRandomDigits(length / 2, excludeZeros);
        String secondSet = generateRandomDigits(length / 2, excludeZeros);
        StringBuilder result = new StringBuilder(length + 1);
        result.append(firstSet).append('-').append(secondSet);
        return result.toString();
    }

    public static String generateSecureSixDigitCode() {
        int number = secureRandomThreadLocal.get().nextInt(1_000_000);
        return String.format("%06d", number);
    }

}
