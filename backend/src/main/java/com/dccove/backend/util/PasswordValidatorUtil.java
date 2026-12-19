package com.dccove.backend.util;

import java.util.regex.Pattern;

public class PasswordValidatorUtil {

    private static final int MIN_LENGTH = 13;
    private static final Pattern UPPERCASE = Pattern.compile("[A-Z]");
    private static final Pattern LOWERCASE = Pattern.compile("[a-z]");
    private static final Pattern DIGIT = Pattern.compile("[0-9]");
    private static final Pattern SPECIAL = Pattern.compile("[!@#$%^&*()\\-_=+\\[\\]{};:'\"`\\\\|,.<>/?~]");

    public static boolean isValid(String password) {
        boolean valid;
        valid = password != null && !password.isBlank();
        valid = valid && password.length() >= MIN_LENGTH;
        valid = valid && UPPERCASE.matcher(password).find();
        valid = valid && LOWERCASE.matcher(password).find();
        valid = valid && DIGIT.matcher(password).find();
        valid = valid && SPECIAL.matcher(password).find();
        return valid;
    }
}
