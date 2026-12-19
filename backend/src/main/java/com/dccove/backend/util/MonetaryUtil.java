package com.dccove.backend.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class MonetaryUtil {

    public static Long convertToCents(BigDecimal amount) {
        // Convert to cents and truncate any fractional cent
        return amount.multiply(new BigDecimal("100")).setScale(0, RoundingMode.DOWN).longValueExact();
    }
}
