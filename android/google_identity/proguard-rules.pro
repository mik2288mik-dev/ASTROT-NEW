# The base Capacitor bridge loads this class only from an installed feature split.
-keep class ru.tvoygoroskop.app.auth.GoogleIdentityAuthHandler {
    public <init>();
    public *;
}
