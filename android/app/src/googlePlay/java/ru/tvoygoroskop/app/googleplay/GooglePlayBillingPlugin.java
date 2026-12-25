package ru.tvoygoroskop.app.googleplay;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryProductDetailsResult;
import com.android.billingclient.api.QueryPurchasesParams;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Capacitor boundary for Google Play Billing Library 9.2.1.
 * Returns store catalog metadata and purchase tokens only; the backend remains
 * the sole authority for verifying purchases and granting entitlements.
 */
@CapacitorPlugin(name = "GooglePlayBilling")
public class GooglePlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {
    private static final String PLAY_SUBSCRIPTIONS_URL =
        "https://play.google.com/store/account/subscriptions?package=ru.tvoygoroskop.app";

    private interface ConnectionCallback {
        void onReady();
        void onFailure(String reason);
    }

    private final Object stateLock = new Object();
    private final List<ConnectionCallback> pendingConnections = new ArrayList<>();
    @Nullable
    private BillingClient billingClient;
    private boolean connecting = false;
    @Nullable
    private PluginCall activePurchaseCall;
    @Nullable
    private String activePurchaseProductId;
    @Nullable
    private String activePurchaseProductType;

    private BillingClient getOrCreateClient() {
        synchronized (stateLock) {
            if (billingClient == null) {
                billingClient = BillingClient.newBuilder(getContext())
                    .setListener(this)
                    .enablePendingPurchases(
                        PendingPurchasesParams.newBuilder()
                            .enableOneTimeProducts()
                            .enablePrepaidPlans()
                            .build()
                    )
                    .enableAutoServiceReconnection()
                    .build();
            }
            return billingClient;
        }
    }

    private void ensureConnected(ConnectionCallback callback) {
        BillingClient client = getOrCreateClient();
        boolean shouldStartConnection = false;
        synchronized (stateLock) {
            if (client.isReady()) {
                callback.onReady();
                return;
            }
            pendingConnections.add(callback);
            if (!connecting) {
                connecting = true;
                shouldStartConnection = true;
            }
        }
        if (!shouldStartConnection) return;

        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) {
                List<ConnectionCallback> callbacks;
                synchronized (stateLock) {
                    connecting = false;
                    callbacks = new ArrayList<>(pendingConnections);
                    pendingConnections.clear();
                }
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    for (ConnectionCallback item : callbacks) {
                        item.onReady();
                    }
                } else {
                    String reason = mapBillingError(billingResult);
                    for (ConnectionCallback item : callbacks) {
                        item.onFailure(reason);
                    }
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                synchronized (stateLock) {
                    connecting = false;
                }
            }
        });
    }

    private String normalizeProductType(@Nullable String rawType) {
        if ("subs".equalsIgnoreCase(rawType) || "SUBS".equalsIgnoreCase(rawType) || "SUBSCRIPTION".equalsIgnoreCase(rawType)) {
            return BillingClient.ProductType.SUBS;
        }
        if ("inapp".equalsIgnoreCase(rawType) || "INAPP".equalsIgnoreCase(rawType) || "ONE_TIME".equalsIgnoreCase(rawType)) {
            return BillingClient.ProductType.INAPP;
        }
        return "";
    }

    private String mapBillingError(@NonNull BillingResult result) {
        int code = result.getResponseCode();
        switch (code) {
            case BillingClient.BillingResponseCode.USER_CANCELED:
                return "GOOGLE_PLAY_PURCHASE_CANCELLED";
            case BillingClient.BillingResponseCode.BILLING_UNAVAILABLE:
                return "GOOGLE_PLAY_BILLING_UNAVAILABLE";
            case BillingClient.BillingResponseCode.SERVICE_UNAVAILABLE:
            case BillingClient.BillingResponseCode.SERVICE_DISCONNECTED:
            case BillingClient.BillingResponseCode.NETWORK_ERROR:
                return "GOOGLE_PLAY_SERVICE_UNAVAILABLE";
            case BillingClient.BillingResponseCode.ITEM_UNAVAILABLE:
                return "GOOGLE_PLAY_PRODUCT_UNAVAILABLE";
            case BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED:
                return "GOOGLE_PLAY_ITEM_ALREADY_OWNED";
            case BillingClient.BillingResponseCode.ITEM_NOT_OWNED:
                return "GOOGLE_PLAY_ITEM_NOT_OWNED";
            case BillingClient.BillingResponseCode.DEVELOPER_ERROR:
                return "GOOGLE_PLAY_DEVELOPER_ERROR";
            case BillingClient.BillingResponseCode.FEATURE_NOT_SUPPORTED:
                return "GOOGLE_PLAY_FEATURE_NOT_SUPPORTED";
            default:
                return "GOOGLE_PLAY_BILLING_ERROR_" + code;
        }
    }

    private JSObject serializeProductDetails(@NonNull ProductDetails details) {
        JSObject obj = new JSObject();
        obj.put("productId", details.getProductId());
        obj.put("productType", details.getProductType());
        obj.put("title", details.getTitle());
        obj.put("name", details.getName());
        obj.put("description", details.getDescription());

        if (BillingClient.ProductType.SUBS.equals(details.getProductType())) {
            JSArray offersArray = new JSArray();
            List<ProductDetails.SubscriptionOfferDetails> offerList = details.getSubscriptionOfferDetails();
            String primaryOfferToken = null;
            String primaryFormattedPrice = null;
            long primaryPriceAmountMicros = 0L;
            String primaryCurrencyCode = null;

            if (offerList != null) {
                for (ProductDetails.SubscriptionOfferDetails offer : offerList) {
                    JSObject offerObj = new JSObject();
                    offerObj.put("offerToken", offer.getOfferToken());
                    offerObj.put("basePlanId", offer.getBasePlanId());
                    if (offer.getOfferId() != null) {
                        offerObj.put("offerId", offer.getOfferId());
                    }

                    JSArray tags = new JSArray();
                    for (String tag : offer.getOfferTags()) {
                        tags.put(tag);
                    }
                    offerObj.put("offerTags", tags);

                    JSArray phasesArray = new JSArray();
                    List<ProductDetails.PricingPhase> phases = offer.getPricingPhases().getPricingPhaseList();
                    for (ProductDetails.PricingPhase phase : phases) {
                        JSObject phaseObj = new JSObject();
                        phaseObj.put("formattedPrice", phase.getFormattedPrice());
                        phaseObj.put("priceAmountMicros", phase.getPriceAmountMicros());
                        phaseObj.put("priceCurrencyCode", phase.getPriceCurrencyCode());
                        phaseObj.put("billingPeriod", phase.getBillingPeriod());
                        phaseObj.put("billingCycleCount", phase.getBillingCycleCount());
                        phaseObj.put("recurrenceMode", phase.getRecurrenceMode());
                        phasesArray.put(phaseObj);

                        if (primaryFormattedPrice == null) {
                            primaryFormattedPrice = phase.getFormattedPrice();
                            primaryPriceAmountMicros = phase.getPriceAmountMicros();
                            primaryCurrencyCode = phase.getPriceCurrencyCode();
                        }
                    }
                    offerObj.put("pricingPhases", phasesArray);
                    offersArray.put(offerObj);

                    if (primaryOfferToken == null) {
                        primaryOfferToken = offer.getOfferToken();
                    }
                }
            }
            obj.put("offers", offersArray);
            if (primaryOfferToken != null) obj.put("offerToken", primaryOfferToken);
            if (primaryFormattedPrice != null) obj.put("formattedPrice", primaryFormattedPrice);
            if (primaryCurrencyCode != null) {
                obj.put("priceAmountMicros", primaryPriceAmountMicros);
                obj.put("priceCurrencyCode", primaryCurrencyCode);
            }
        } else {
            ProductDetails.OneTimePurchaseOfferDetails selectedOffer = selectOneTimeOffer(details);
            if (selectedOffer != null) {
                obj.put("formattedPrice", selectedOffer.getFormattedPrice());
                obj.put("priceAmountMicros", selectedOffer.getPriceAmountMicros());
                obj.put("priceCurrencyCode", selectedOffer.getPriceCurrencyCode());
                if (selectedOffer.getOfferToken() != null) {
                    obj.put("offerToken", selectedOffer.getOfferToken());
                }
            }
        }
        return obj;
    }

    @Nullable
    private ProductDetails.OneTimePurchaseOfferDetails selectOneTimeOffer(@NonNull ProductDetails details) {
        List<ProductDetails.OneTimePurchaseOfferDetails> offerList = details.getOneTimePurchaseOfferDetailsList();
        if (offerList != null && !offerList.isEmpty()) {
            return offerList.get(0);
        }
        return details.getOneTimePurchaseOfferDetails();
    }

    private JSObject serializePurchase(@NonNull Purchase purchase, @Nullable String productType) {
        JSObject obj = new JSObject();
        List<String> products = purchase.getProducts();
        JSArray productIds = new JSArray();
        for (String id : products) {
            productIds.put(id);
        }
        obj.put("productIds", productIds);
        if (!products.isEmpty()) {
            obj.put("productId", products.get(0));
        }
        if (productType != null) {
            obj.put("productType", productType);
        }
        obj.put("purchaseToken", purchase.getPurchaseToken());
        if (purchase.getOrderId() != null) {
            obj.put("orderId", purchase.getOrderId());
        }
        obj.put("purchaseTime", purchase.getPurchaseTime());
        obj.put("purchaseState", purchase.getPurchaseState());
        obj.put("isAcknowledged", purchase.isAcknowledged());
        obj.put("isAutoRenewing", purchase.isAutoRenewing());
        if (purchase.getAccountIdentifiers() != null && purchase.getAccountIdentifiers().getObfuscatedAccountId() != null) {
            obj.put("obfuscatedAccountId", purchase.getAccountIdentifiers().getObfuscatedAccountId());
        }
        if (purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
            obj.put("status", "PURCHASED");
        } else if (purchase.getPurchaseState() == Purchase.PurchaseState.PENDING) {
            obj.put("status", "PENDING");
        } else {
            obj.put("status", "UNSPECIFIED");
        }
        return obj;
    }

    @PluginMethod
    public void isAvailable(PluginCall call) {
        ensureConnected(new ConnectionCallback() {
            @Override
            public void onReady() {
                BillingClient client = getOrCreateClient();
                BillingResult subsSupport = client.isFeatureSupported(BillingClient.FeatureType.SUBSCRIPTIONS);
                boolean subscriptionsSupported =
                    subsSupport.getResponseCode() == BillingClient.BillingResponseCode.OK;
                JSObject payload = new JSObject();
                payload.put("available", client.isReady());
                payload.put("subscriptionsSupported", subscriptionsSupported);
                if (!client.isReady()) {
                    payload.put("reason", "GOOGLE_PLAY_BILLING_UNAVAILABLE");
                }
                call.resolve(payload);
            }

            @Override
            public void onFailure(String reason) {
                JSObject payload = new JSObject();
                payload.put("available", false);
                payload.put("subscriptionsSupported", false);
                payload.put("reason", reason);
                call.resolve(payload);
            }
        });
    }

    @PluginMethod
    public void getProducts(PluginCall call) {
        String productType = normalizeProductType(call.getString("productType", ""));
        if (productType.isEmpty()) {
            call.reject("GOOGLE_PLAY_PRODUCT_TYPE_REQUIRED");
            return;
        }
        JSArray requested = call.getArray("productIds", new JSArray());
        List<QueryProductDetailsParams.Product> productList = new ArrayList<>();
        for (int i = 0; i < requested.length(); i++) {
            String productId = requested.optString(i, "").trim();
            if (!productId.isEmpty()) {
                productList.add(
                    QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(productId)
                        .setProductType(productType)
                        .build()
                );
            }
        }
        if (productList.isEmpty()) {
            call.resolve(new JSObject().put("products", new JSArray()));
            return;
        }

        ensureConnected(new ConnectionCallback() {
            @Override
            public void onReady() {
                QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                    .setProductList(productList)
                    .build();
                getOrCreateClient().queryProductDetailsAsync(
                    params,
                    (BillingResult billingResult, QueryProductDetailsResult productDetailsResult) -> {
                        if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                            call.reject(mapBillingError(billingResult));
                            return;
                        }
                        JSArray values = new JSArray();
                        List<ProductDetails> detailsList = productDetailsResult.getProductDetailsList();
                        if (detailsList != null) {
                            for (ProductDetails details : detailsList) {
                                values.put(serializeProductDetails(details));
                            }
                        }
                        call.resolve(new JSObject().put("products", values));
                    }
                );
            }

            @Override
            public void onFailure(String reason) {
                call.reject(reason);
            }
        });
    }

    @PluginMethod
    public void purchaseSubscription(PluginCall call) {
        String productId = call.getString("productId", "").trim();
        String requestedOfferToken = call.getString("offerToken", "").trim();
        String obfuscatedAccountId = call.getString("obfuscatedAccountId", "").trim();
        if (productId.isEmpty() || obfuscatedAccountId.isEmpty()) {
            call.reject("GOOGLE_PLAY_PURCHASE_ARGUMENTS_REQUIRED");
            return;
        }
        Activity activity = getActivity();
        if (activity == null) {
            call.reject("GOOGLE_PLAY_ACTIVITY_UNAVAILABLE");
            return;
        }
        synchronized (stateLock) {
            if (activePurchaseCall != null) {
                call.reject("GOOGLE_PLAY_PURCHASE_ALREADY_IN_PROGRESS");
                return;
            }
            activePurchaseCall = call;
            activePurchaseProductId = productId;
            activePurchaseProductType = BillingClient.ProductType.SUBS;
        }

        ensureConnected(new ConnectionCallback() {
            @Override
            public void onReady() {
                QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                    .setProductList(Collections.singletonList(
                        QueryProductDetailsParams.Product.newBuilder()
                            .setProductId(productId)
                            .setProductType(BillingClient.ProductType.SUBS)
                            .build()
                    ))
                    .build();
                getOrCreateClient().queryProductDetailsAsync(
                    params,
                    (BillingResult billingResult, QueryProductDetailsResult result) -> {
                        if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                            rejectActivePurchase(mapBillingError(billingResult));
                            return;
                        }
                        List<ProductDetails> detailsList = result.getProductDetailsList();
                        if (detailsList == null || detailsList.isEmpty()) {
                            rejectActivePurchase("GOOGLE_PLAY_PRODUCT_UNAVAILABLE");
                            return;
                        }
                        ProductDetails details = detailsList.get(0);
                        List<ProductDetails.SubscriptionOfferDetails> offers = details.getSubscriptionOfferDetails();
                        if (offers == null || offers.isEmpty()) {
                            rejectActivePurchase("GOOGLE_PLAY_OFFER_UNAVAILABLE");
                            return;
                        }
                        String selectedOfferToken = null;
                        if (!requestedOfferToken.isEmpty()) {
                            for (ProductDetails.SubscriptionOfferDetails offer : offers) {
                                if (requestedOfferToken.equals(offer.getOfferToken())) {
                                    selectedOfferToken = offer.getOfferToken();
                                    break;
                                }
                            }
                        }
                        if (selectedOfferToken == null) {
                            selectedOfferToken = offers.get(0).getOfferToken();
                        }

                        BillingFlowParams.ProductDetailsParams productDetailsParams =
                            BillingFlowParams.ProductDetailsParams.newBuilder()
                                .setProductDetails(details)
                                .setOfferToken(selectedOfferToken)
                                .build();

                        BillingFlowParams flowParams = BillingFlowParams.newBuilder()
                            .setProductDetailsParamsList(Collections.singletonList(productDetailsParams))
                            .setObfuscatedAccountId(obfuscatedAccountId)
                            .build();

                        activity.runOnUiThread(() -> {
                            BillingResult launchResult = getOrCreateClient().launchBillingFlow(activity, flowParams);
                            if (launchResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                                rejectActivePurchase(mapBillingError(launchResult));
                            }
                        });
                    }
                );
            }

            @Override
            public void onFailure(String reason) {
                rejectActivePurchase(reason);
            }
        });
    }

    @PluginMethod
    public void purchaseProduct(PluginCall call) {
        String productId = call.getString("productId", "").trim();
        String obfuscatedAccountId = call.getString("obfuscatedAccountId", "").trim();
        if (productId.isEmpty() || obfuscatedAccountId.isEmpty()) {
            call.reject("GOOGLE_PLAY_PURCHASE_ARGUMENTS_REQUIRED");
            return;
        }
        Activity activity = getActivity();
        if (activity == null) {
            call.reject("GOOGLE_PLAY_ACTIVITY_UNAVAILABLE");
            return;
        }
        synchronized (stateLock) {
            if (activePurchaseCall != null) {
                call.reject("GOOGLE_PLAY_PURCHASE_ALREADY_IN_PROGRESS");
                return;
            }
            activePurchaseCall = call;
            activePurchaseProductId = productId;
            activePurchaseProductType = BillingClient.ProductType.INAPP;
        }

        ensureConnected(new ConnectionCallback() {
            @Override
            public void onReady() {
                QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                    .setProductList(Collections.singletonList(
                        QueryProductDetailsParams.Product.newBuilder()
                            .setProductId(productId)
                            .setProductType(BillingClient.ProductType.INAPP)
                            .build()
                    ))
                    .build();
                getOrCreateClient().queryProductDetailsAsync(
                    params,
                    (BillingResult billingResult, QueryProductDetailsResult result) -> {
                        if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                            rejectActivePurchase(mapBillingError(billingResult));
                            return;
                        }
                        List<ProductDetails> detailsList = result.getProductDetailsList();
                        if (detailsList == null || detailsList.isEmpty()) {
                            rejectActivePurchase("GOOGLE_PLAY_PRODUCT_UNAVAILABLE");
                            return;
                        }
                        ProductDetails details = detailsList.get(0);
                        BillingFlowParams.ProductDetailsParams.Builder detailsParamsBuilder =
                            BillingFlowParams.ProductDetailsParams.newBuilder()
                                .setProductDetails(details);
                        ProductDetails.OneTimePurchaseOfferDetails offer = selectOneTimeOffer(details);
                        if (offer != null && offer.getOfferToken() != null && !offer.getOfferToken().isEmpty()) {
                            detailsParamsBuilder.setOfferToken(offer.getOfferToken());
                        }

                        BillingFlowParams flowParams = BillingFlowParams.newBuilder()
                            .setProductDetailsParamsList(Collections.singletonList(detailsParamsBuilder.build()))
                            .setObfuscatedAccountId(obfuscatedAccountId)
                            .build();

                        activity.runOnUiThread(() -> {
                            BillingResult launchResult = getOrCreateClient().launchBillingFlow(activity, flowParams);
                            if (launchResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                                rejectActivePurchase(mapBillingError(launchResult));
                            }
                        });
                    }
                );
            }

            @Override
            public void onFailure(String reason) {
                rejectActivePurchase(reason);
            }
        });
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult billingResult, @Nullable List<Purchase> purchases) {
        PluginCall call;
        String expectedProductId;
        String expectedProductType;
        synchronized (stateLock) {
            call = activePurchaseCall;
            expectedProductId = activePurchaseProductId;
            expectedProductType = activePurchaseProductType;
            activePurchaseCall = null;
            activePurchaseProductId = null;
            activePurchaseProductType = null;
        }
        if (call == null) return;

        int responseCode = billingResult.getResponseCode();
        if (responseCode == BillingClient.BillingResponseCode.USER_CANCELED) {
            JSObject payload = new JSObject();
            payload.put("status", "CANCELLED");
            if (expectedProductId != null) payload.put("productId", expectedProductId);
            if (expectedProductType != null) payload.put("productType", expectedProductType);
            call.resolve(payload);
            return;
        }
        if (responseCode != BillingClient.BillingResponseCode.OK || purchases == null || purchases.isEmpty()) {
            call.reject(mapBillingError(billingResult));
            return;
        }

        Purchase matched = null;
        if (expectedProductId != null) {
            for (Purchase candidate : purchases) {
                if (candidate.getProducts().contains(expectedProductId)) {
                    matched = candidate;
                    break;
                }
            }
        }
        if (matched == null) {
            matched = purchases.get(0);
        }
        call.resolve(serializePurchase(matched, expectedProductType));
    }

    private void rejectActivePurchase(String reason) {
        PluginCall call;
        synchronized (stateLock) {
            call = activePurchaseCall;
            activePurchaseCall = null;
            activePurchaseProductId = null;
            activePurchaseProductType = null;
        }
        if (call != null) {
            call.reject(reason);
        }
    }

    @PluginMethod
    public void acknowledgePurchase(PluginCall call) {
        String purchaseToken = call.getString("purchaseToken", "").trim();
        if (purchaseToken.isEmpty()) {
            call.reject("GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED");
            return;
        }
        ensureConnected(new ConnectionCallback() {
            @Override
            public void onReady() {
                AcknowledgePurchaseParams params = AcknowledgePurchaseParams.newBuilder()
                    .setPurchaseToken(purchaseToken)
                    .build();
                getOrCreateClient().acknowledgePurchase(params, billingResult -> {
                    if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                        call.resolve(new JSObject().put("acknowledged", true));
                    } else {
                        call.reject(mapBillingError(billingResult));
                    }
                });
            }

            @Override
            public void onFailure(String reason) {
                call.reject(reason);
            }
        });
    }

    @PluginMethod
    public void consumePurchase(PluginCall call) {
        String purchaseToken = call.getString("purchaseToken", "").trim();
        if (purchaseToken.isEmpty()) {
            call.reject("GOOGLE_PLAY_PURCHASE_TOKEN_REQUIRED");
            return;
        }
        ensureConnected(new ConnectionCallback() {
            @Override
            public void onReady() {
                ConsumeParams params = ConsumeParams.newBuilder()
                    .setPurchaseToken(purchaseToken)
                    .build();
                getOrCreateClient().consumeAsync(params, (billingResult, token) -> {
                    if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                        JSObject payload = new JSObject();
                        payload.put("consumed", true);
                        payload.put("purchaseToken", token);
                        call.resolve(payload);
                    } else {
                        call.reject(mapBillingError(billingResult));
                    }
                });
            }

            @Override
            public void onFailure(String reason) {
                call.reject(reason);
            }
        });
    }

    @PluginMethod
    public void queryPurchases(PluginCall call) {
        String productType = normalizeProductType(call.getString("productType", ""));
        if (productType.isEmpty()) {
            call.reject("GOOGLE_PLAY_PRODUCT_TYPE_REQUIRED");
            return;
        }
        ensureConnected(new ConnectionCallback() {
            @Override
            public void onReady() {
                QueryPurchasesParams params = QueryPurchasesParams.newBuilder()
                    .setProductType(productType)
                    .build();
                getOrCreateClient().queryPurchasesAsync(params, (billingResult, purchases) -> {
                    if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                        call.reject(mapBillingError(billingResult));
                        return;
                    }
                    JSArray values = new JSArray();
                    if (purchases != null) {
                        for (Purchase purchase : purchases) {
                            values.put(serializePurchase(purchase, productType));
                        }
                    }
                    call.resolve(new JSObject().put("purchases", values));
                });
            }

            @Override
            public void onFailure(String reason) {
                call.reject(reason);
            }
        });
    }

    @PluginMethod
    public void openSubscriptionManagement(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(PLAY_SUBSCRIPTIONS_URL));
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {
            getContext().startActivity(intent);
            call.resolve(new JSObject().put("opened", true));
        } catch (Exception error) {
            call.reject("GOOGLE_PLAY_SUBSCRIPTIONS_UNAVAILABLE", error);
        }
    }

    @Override
    protected void handleOnDestroy() {
        BillingClient clientToClose;
        synchronized (stateLock) {
            clientToClose = billingClient;
            billingClient = null;
            connecting = false;
            pendingConnections.clear();
            activePurchaseCall = null;
            activePurchaseProductId = null;
            activePurchaseProductType = null;
        }
        if (clientToClose != null) {
            try {
                clientToClose.endConnection();
            } catch (Exception ignored) {
                // Best-effort cleanup on plugin teardown.
            }
        }
        super.handleOnDestroy();
    }
}
