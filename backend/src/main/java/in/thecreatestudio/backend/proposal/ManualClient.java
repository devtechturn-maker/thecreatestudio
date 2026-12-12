package in.thecreatestudio.backend.proposal;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** A client handled without a proposal: who they are, what the work is and the agreed total fee. */
public record ManualClient(
        @NotBlank(message = "Enter the client name") @Size(max = 120) String clientName,
        @Size(max = 30) @Pattern(regexp = "^$|^[6-9]\\d{9}$", message = "Enter a 10-digit mobile number") String clientPhone,
        @Size(max = 255) @Email(message = "Enter a valid email address") String clientEmail,
        @Size(max = 160) String clientCompany,
        @NotBlank(message = "Enter what the work is") @Size(max = 200) String title,
        @Min(value = 0, message = "The fee cannot be negative") @Max(100_000_000_000L) long amountPaise,
        /** Set for monthly billing; then amountPaise is ignored. */
        @Min(value = 1, message = "Enter the monthly fee") @Max(100_000_000_000L) Long monthlyFeePaise,
        java.time.LocalDate billingStart,
        @Size(max = 2000) String note) {}
