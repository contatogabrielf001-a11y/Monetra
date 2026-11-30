
package monetra.dto;

public record LoginResponse(
    String accessToken,
    String tokenType
) {}
