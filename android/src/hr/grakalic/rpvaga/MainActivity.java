package hr.grakalic.rpvaga;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.health.connect.HealthConnectException;
import android.health.connect.HealthConnectManager;
import android.health.connect.ReadRecordsRequestUsingFilters;
import android.health.connect.ReadRecordsResponse;
import android.health.connect.TimeInstantRangeFilter;
import android.health.connect.datatypes.BodyFatRecord;
import android.health.connect.datatypes.Record;
import android.health.connect.datatypes.WeightRecord;
import android.net.Uri;
import android.os.Bundle;
import android.os.OutcomeReceiver;
import android.provider.Browser;
import android.util.Base64;
import android.view.Gravity;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.function.Consumer;

/** Čita težinu i mast iz Health Connecta i otvara RP Analytics s tim mjerenjima. */
public class MainActivity extends Activity {
    private static final String URL = "https://dalibor1210.github.io/rp-fitness/analytics.html";
    private static final String READ_WEIGHT = "android.permission.health.READ_WEIGHT";
    private static final String READ_FAT = "android.permission.health.READ_BODY_FAT";

    private SharedPreferences prefs;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences("app", MODE_PRIVATE);
        TextView text = new TextView(this);
        text.setText(R.string.reading);
        text.setGravity(Gravity.CENTER);
        text.setTextSize(16);
        setContentView(text);

        String action = getIntent().getAction();
        if ("android.intent.action.VIEW_PERMISSION_USAGE".equals(action)) {
            message(getString(R.string.privacy), false);
            return;
        }
        if ("hr.grakalic.rpvaga.BROWSER".equals(action)) prefs.edit().remove("browser").apply();
        if (getSystemService(HealthConnectManager.class) == null) {
            message(getString(R.string.no_hc), false);
        } else if (granted(READ_WEIGHT)) {
            read();
        } else if (state == null) {
            requestPermissions(new String[] {READ_WEIGHT, READ_FAT}, 1);
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        if (granted(READ_WEIGHT)) read();
        else message(getString(R.string.need_perm), true);
    }

    private boolean granted(String permission) {
        return checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED;
    }

    private void read() {
        readAll(WeightRecord.class, weights -> {
            if (granted(READ_FAT)) readAll(BodyFatRecord.class, fats -> send(weights, fats));
            else send(weights, new ArrayList<>());
        });
    }

    private <T extends Record> void readAll(Class<T> type, Consumer<List<T>> done) {
        Instant now = Instant.now();
        ReadRecordsRequestUsingFilters<T> request = new ReadRecordsRequestUsingFilters.Builder<>(type)
                .setTimeRangeFilter(new TimeInstantRangeFilter.Builder()
                        .setStartTime(now.minus(Duration.ofDays(30))).setEndTime(now.plusSeconds(60)).build())
                .setPageSize(1000)
                .build();
        getSystemService(HealthConnectManager.class).readRecords(request, getMainExecutor(),
                new OutcomeReceiver<ReadRecordsResponse<T>, HealthConnectException>() {
                    @Override
                    public void onResult(ReadRecordsResponse<T> response) {
                        done.accept(onlyRenpho(response.getRecords()));
                    }

                    @Override
                    public void onError(HealthConnectException e) {
                        message(getString(R.string.error) + " " + e.getMessage(), false);
                    }
                });
    }

    /** Ako i druge aplikacije zapisuju težinu, uzmi samo RENPHO. */
    private static <T extends Record> List<T> onlyRenpho(List<T> all) {
        List<T> renpho = new ArrayList<>();
        for (T r : all) {
            String source = r.getMetadata().getDataOrigin().getPackageName();
            if (source != null && source.toLowerCase(Locale.ROOT).contains("renpho")) renpho.add(r);
        }
        return renpho.isEmpty() ? all : renpho;
    }

    private void send(List<WeightRecord> weights, List<BodyFatRecord> fats) {
        try {
            JSONArray rows = new JSONArray();
            for (WeightRecord w : weights) {
                BodyFatRecord fat = null;
                long best = 180;
                for (BodyFatRecord f : fats) {
                    long gap = Math.abs(Duration.between(f.getTime(), w.getTime()).getSeconds());
                    if (gap < best) { best = gap; fat = f; }
                }
                ZonedDateTime t = w.getTime().atZone(ZoneId.systemDefault());
                rows.put(new JSONArray()
                        .put(t.format(DateTimeFormatter.ofPattern("yyyy-MM-dd", Locale.ROOT)))
                        .put(t.format(DateTimeFormatter.ofPattern("HH:mm:ss", Locale.ROOT)))
                        .put(Math.round(w.getWeight().getInGrams() / 10) / 100.0)
                        .put(fat == null ? JSONObject.NULL : (Object) (Math.round(fat.getPercentage().getValue() * 10) / 10.0)));
            }
            String key = prefs.getString("key", null);
            if (key == null) {
                key = UUID.randomUUID().toString();
                prefs.edit().putString("key", key).apply();
            }
            byte[] json = new JSONObject().put("k", key).put("w", rows).toString().getBytes(StandardCharsets.UTF_8);
            // Podaci idu iza #, a taj dio adrese preglednik ne šalje serveru
            pickBrowser(Uri.parse(URL + "#hc=" + Base64.encodeToString(json, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING)));
        } catch (Exception e) {
            message(getString(R.string.error) + " " + e.getMessage(), false);
        }
    }

    /** Podaci RP Fitnessa žive u jednom pregledniku, zato se on bira jednom i pamti. */
    private void pickBrowser(Uri uri) {
        Intent view = new Intent(Intent.ACTION_VIEW, Uri.parse(URL)).addCategory(Intent.CATEGORY_BROWSABLE);
        Map<String, String> apps = new LinkedHashMap<>();
        for (ResolveInfo info : getPackageManager().queryIntentActivities(view, PackageManager.MATCH_ALL)) {
            apps.put(info.activityInfo.packageName, info.loadLabel(getPackageManager()).toString());
        }
        String saved = prefs.getString("browser", null);
        List<String> packages = new ArrayList<>(apps.keySet());
        if (packages.isEmpty()) {
            message(getString(R.string.no_browser), false);
        } else if (saved != null && apps.containsKey(saved)) {
            open(uri, saved);
        } else if (packages.size() == 1) {
            open(uri, packages.get(0));
        } else {
            new AlertDialog.Builder(this)
                    .setTitle(R.string.pick_browser)
                    .setItems(apps.values().toArray(new String[0]), (d, i) -> {
                        prefs.edit().putString("browser", packages.get(i)).apply();
                        open(uri, packages.get(i));
                    })
                    .setOnCancelListener(d -> finish())
                    .show();
        }
    }

    private void open(Uri uri, String browser) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri)
                    .addCategory(Intent.CATEGORY_BROWSABLE)
                    .setPackage(browser)
                    .putExtra(Browser.EXTRA_APPLICATION_ID, getPackageName()));
            finish();
        } catch (Exception e) {
            prefs.edit().remove("browser").apply();
            message(getString(R.string.error) + " " + e.getMessage(), false);
        }
    }

    private void message(String text, boolean settings) {
        if (isFinishing()) return;
        AlertDialog.Builder dialog = new AlertDialog.Builder(this)
                .setMessage(text)
                .setNegativeButton(R.string.close, null)
                .setOnDismissListener(d -> finish());
        if (settings) {
            dialog.setPositiveButton(R.string.settings, (d, i) -> {
                try {
                    startActivity(new Intent(HealthConnectManager.ACTION_MANAGE_HEALTH_PERMISSIONS)
                            .putExtra(Intent.EXTRA_PACKAGE_NAME, getPackageName()));
                } catch (Exception e) {
                    try {
                        startActivity(new Intent("android.health.connect.action.HEALTH_HOME_SETTINGS"));
                    } catch (Exception ignored) {
                    }
                }
            });
        }
        dialog.show();
    }
}
