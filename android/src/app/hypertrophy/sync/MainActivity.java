package app.hypertrophy.sync;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.health.connect.AggregateRecordsGroupedByPeriodResponse;
import android.health.connect.AggregateRecordsRequest;
import android.health.connect.AggregateRecordsResponse;
import android.health.connect.HealthConnectException;
import android.health.connect.HealthConnectManager;
import android.health.connect.LocalTimeRangeFilter;
import android.health.connect.ReadRecordsRequestUsingFilters;
import android.health.connect.ReadRecordsResponse;
import android.health.connect.TimeInstantRangeFilter;
import android.health.connect.datatypes.AggregationType;
import android.health.connect.datatypes.BodyFatRecord;
import android.health.connect.datatypes.DataOrigin;
import android.health.connect.datatypes.HeartRateRecord;
import android.health.connect.datatypes.HeartRateVariabilityRmssdRecord;
import android.health.connect.datatypes.Record;
import android.health.connect.datatypes.RestingHeartRateRecord;
import android.health.connect.datatypes.SleepSessionRecord;
import android.health.connect.datatypes.StepsRecord;
import android.health.connect.datatypes.TotalCaloriesBurnedRecord;
import android.health.connect.datatypes.WeightRecord;
import android.health.connect.datatypes.units.Energy;
import android.net.Uri;
import android.os.Bundle;
import android.os.OutcomeReceiver;
import android.provider.Browser;
import android.util.Base64;
import android.view.Gravity;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import java.util.function.Consumer;

/** Čita težinu i mast iz Health Connecta i otvara Analytics s tim mjerenjima. Za oporavak čita i san, puls, HRV, korake i kalorije. */
public class MainActivity extends Activity {
    private static final String URL = "https://dalibor1210.github.io/rp-fitness/analytics.html";
    private static final String READ_WEIGHT = "android.permission.health.READ_WEIGHT";
    private static final String READ_FAT = "android.permission.health.READ_BODY_FAT";

    /** Moja vaga (za Moje tijelo) prenosi samo vagu. */
    private static final boolean RECOVERY = true;
    private static final String HEALTH = "android.permission.health.READ_";
    private static final String[] RECOVERY_PERMISSIONS = {HEALTH + "SLEEP", HEALTH + "HEART_RATE", HEALTH + "HEART_RATE_VARIABILITY",
            HEALTH + "RESTING_HEART_RATE", HEALTH + "STEPS", HEALTH + "TOTAL_CALORIES_BURNED"};
    /** Oura i Fitbit podaci stariji od 30 dana; čitanje starijih traži dopuštenje za povijest. */
    private static final int DAYS = 365;
    private static final String HISTORY = "android.permission.health.READ_HEALTH_DATA_HISTORY";

    private SharedPreferences prefs;
    private TextView status;
    private JSONArray weightRows = new JSONArray();
    private final JSONArray nights = new JSONArray();
    /** datum -> [koraci Fitbit, kalorije, puls u mirovanju, koraci Oura] */
    private final Map<String, Object[]> days = new TreeMap<>();

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences("app", MODE_PRIVATE);
        TextView text = new TextView(this);
        status = text;
        text.setText(R.string.reading);
        text.setGravity(Gravity.CENTER);
        text.setTextSize(16);
        setContentView(text);

        String action = getIntent().getAction();
        if ("android.intent.action.VIEW_PERMISSION_USAGE".equals(action)) {
            message(getString(R.string.privacy), false);
            return;
        }
        if ("app.hypertrophy.sync.BROWSER".equals(action)) prefs.edit().remove("browser").apply();
        if (getSystemService(HealthConnectManager.class) == null) {
            message(getString(R.string.no_hc), false);
        } else if (missing().isEmpty() || (anyGranted() && prefs.getBoolean("asked", false))) {
            read();
        } else if (state == null) {
            requestPermissions(missing().toArray(new String[0]), 1);
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        prefs.edit().putBoolean("asked", true).apply();
        if (anyGranted()) read();
        else message(getString(R.string.need_perm), true);
    }

    private static List<String> wanted() {
        List<String> all = new ArrayList<>(List.of(READ_WEIGHT, READ_FAT));
        if (RECOVERY) { all.addAll(List.of(RECOVERY_PERMISSIONS)); all.add(HISTORY); }
        return all;
    }

    private List<String> missing() {
        List<String> out = new ArrayList<>();
        for (String p : wanted()) if (!granted(p)) out.add(p);
        return out;
    }

    private boolean anyGranted() {
        return missing().size() < wanted().size();
    }

    private boolean granted(String permission) {
        return checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED;
    }

    private void read() {
        readAll(WeightRecord.class, READ_WEIGHT, weights -> readAll(BodyFatRecord.class, READ_FAT, fats -> {
            try {
                weightRows = weightRows(onlyRenpho(weights), onlyRenpho(fats));
            } catch (Exception e) {
                message(getString(R.string.error) + " " + e.getMessage(), false);
                return;
            }
            if (RECOVERY) readRecovery();
            else send();
        }));
    }

    /** Čita sve stranice. Bez dopuštenja ili uz grešku vraća ono što ima, da jedan podatak ne zaustavi ostale. */
    private <T extends Record> void readAll(Class<T> type, String permission, Consumer<List<T>> done) {
        if (granted(permission)) readPage(type, -1, new ArrayList<>(), done);
        else done.accept(new ArrayList<>());
    }

    private <T extends Record> void readPage(Class<T> type, long token, List<T> all, Consumer<List<T>> done) {
        Instant now = Instant.now();
        ReadRecordsRequestUsingFilters.Builder<T> request = new ReadRecordsRequestUsingFilters.Builder<>(type)
                .setTimeRangeFilter(new TimeInstantRangeFilter.Builder()
                        .setStartTime(now.minus(Duration.ofDays(DAYS))).setEndTime(now.plusSeconds(60)).build())
                .setPageSize(2000);
        if (token != -1) request.setPageToken(token);
        manager().readRecords(request.build(), getMainExecutor(),
                new OutcomeReceiver<ReadRecordsResponse<T>, HealthConnectException>() {
                    @Override
                    public void onResult(ReadRecordsResponse<T> response) {
                        all.addAll(response.getRecords());
                        long next = response.getNextPageToken();
                        if (next != -1 && all.size() < 60000) readPage(type, next, all, done);
                        else done.accept(all);
                    }

                    @Override
                    public void onError(HealthConnectException e) {
                        // Greška u jednom čitanju ne smije zaustaviti sinkronizaciju; ostalo se šalje kao i prije
                        done.accept(all);
                    }
                });
    }

    private HealthConnectManager manager() {
        return getSystemService(HealthConnectManager.class);
    }

    /** f = Fitbit (Google Health), o = Oura, ostali izvori se ne koriste. */
    private static String source(Record r) {
        String p = String.valueOf(r.getMetadata().getDataOrigin().getPackageName()).toLowerCase(Locale.ROOT);
        return p.contains("fitbit") ? "f" : p.contains("oura") ? "o" : null;
    }

    private void readRecovery() {
        readAll(SleepSessionRecord.class, HEALTH + "SLEEP", sleep ->
                readAll(HeartRateVariabilityRmssdRecord.class, HEALTH + "HEART_RATE_VARIABILITY", hrv ->
                        readAll(RestingHeartRateRecord.class, HEALTH + "RESTING_HEART_RATE", rest -> {
                            String fitbit = "com.fitbit.FitbitMobile", oura = "com.ouraring.oura";
                            for (SleepSessionRecord s : sleep) {
                                String name = s.getMetadata().getDataOrigin().getPackageName();
                                if ("f".equals(source(s))) fitbit = name;
                                else if ("o".equals(source(s))) oura = name;
                            }
                            for (RestingHeartRateRecord r : rest) {
                                if ("f".equals(source(r))) day(date(r.getTime()))[2] = r.getBeatsPerMinute();
                            }
                            DataOrigin origin = new DataOrigin.Builder().setPackageName(fitbit).build();
                            DataOrigin ring = new DataOrigin.Builder().setPackageName(oura).build();
                            daily(StepsRecord.STEPS_COUNT_TOTAL, HEALTH + "STEPS", origin, 0, v -> v, () ->
                                    daily(TotalCaloriesBurnedRecord.ENERGY_TOTAL, HEALTH + "TOTAL_CALORIES_BURNED", origin, 1,
                                            (Energy v) -> Math.round(v.getInCalories() / 1000), () ->
                                            daily(StepsRecord.STEPS_COUNT_TOTAL, HEALTH + "STEPS", ring, 3, v -> v, () -> night(sleep, hrv, 0))));
                        })));
    }

    private Object[] day(String date) {
        return days.computeIfAbsent(date, d -> new Object[4]);
    }

    private static String date(Instant t) {
        return t.atZone(ZoneId.systemDefault()).toLocalDate().toString();
    }

    private interface Convert<T> {
        long apply(T value);
    }

    /** Zbroj po danu samo iz jednog izvora, da se koraci i kalorije dvaju uređaja ne zbroje. */
    private <T> void daily(AggregationType<T> type, String permission, DataOrigin origin, int column, Convert<T> convert, Runnable next) {
        if (!granted(permission)) {
            next.run();
            return;
        }
        LocalDate today = LocalDate.now();
        AggregateRecordsRequest<T> request = new AggregateRecordsRequest.Builder<T>(new LocalTimeRangeFilter.Builder()
                .setStartTime(today.minusDays(DAYS - 1).atStartOfDay()).setEndTime(today.atStartOfDay()).build())
                .addAggregationType(type).addDataOriginsFilter(origin).build();
        manager().aggregateGroupByPeriod(request, Period.ofDays(1), getMainExecutor(),
                new OutcomeReceiver<List<AggregateRecordsGroupedByPeriodResponse<T>>, HealthConnectException>() {
                    @Override
                    public void onResult(List<AggregateRecordsGroupedByPeriodResponse<T>> groups) {
                        for (AggregateRecordsGroupedByPeriodResponse<T> g : groups) {
                            T value = g.get(type);
                            if (value != null) day(g.getStartTime().toLocalDate().toString())[column] = convert.apply(value);
                        }
                        next.run();
                    }

                    @Override
                    public void onError(HealthConnectException e) {
                        next.run();
                    }
                });
    }

    /** Jedan po jedan san: trajanje, faze, prosječni puls i HRV istog uređaja u tom razdoblju. */
    private void night(List<SleepSessionRecord> sleep, List<HeartRateVariabilityRmssdRecord> hrv, int i) {
        if (i >= sleep.size()) {
            send();
            return;
        }
        // Napredak u postocima: svaka noć je jedan korak
        status.setText(getString(R.string.reading) + " " + (i * 100 / sleep.size()) + " %");
        SleepSessionRecord s = sleep.get(i);
        String source = source(s);
        if (source == null) {
            night(sleep, hrv, i + 1);
            return;
        }
        long total = Duration.between(s.getStartTime(), s.getEndTime()).getSeconds(), deep = 0, rem = 0, light = 0, awake = 0;
        for (SleepSessionRecord.Stage stage : s.getStages()) {
            long sec = Duration.between(stage.getStartTime(), stage.getEndTime()).getSeconds();
            switch (stage.getType()) {
                case SleepSessionRecord.StageType.STAGE_TYPE_SLEEPING_DEEP: deep += sec; break;
                case SleepSessionRecord.StageType.STAGE_TYPE_SLEEPING_REM: rem += sec; break;
                case SleepSessionRecord.StageType.STAGE_TYPE_SLEEPING:
                case SleepSessionRecord.StageType.STAGE_TYPE_SLEEPING_LIGHT: light += sec; break;
                case SleepSessionRecord.StageType.STAGE_TYPE_AWAKE:
                case SleepSessionRecord.StageType.STAGE_TYPE_AWAKE_IN_BED:
                case SleepSessionRecord.StageType.STAGE_TYPE_AWAKE_OUT_OF_BED: awake += sec; break;
                default:
            }
        }
        long asleep = deep + rem + light > 0 ? deep + rem + light : total - awake;
        double sum = 0;
        int count = 0;
        for (HeartRateVariabilityRmssdRecord h : hrv) {
            if (!h.getTime().isBefore(s.getStartTime()) && !h.getTime().isAfter(s.getEndTime()) && source.equals(source(h))) {
                sum += h.getHeartRateVariabilityMillis();
                count++;
            }
        }
        // Neki uređaji HRV zapišu tek nakon buđenja
        if (count == 0 && total >= 3 * 3600) {
            for (HeartRateVariabilityRmssdRecord h : hrv) {
                if (h.getTime().isAfter(s.getEndTime()) && h.getTime().isBefore(s.getEndTime().plusSeconds(6 * 3600)) && source.equals(source(h))) {
                    sum += h.getHeartRateVariabilityMillis();
                    count++;
                }
            }
        }
        JSONArray row = new JSONArray().put(source).put(date(s.getEndTime())).put(s.getStartTime().getEpochSecond() / 60)
                .put(s.getEndTime().getEpochSecond() / 60).put(asleep / 60).put(deep / 60).put(rem / 60).put(light / 60).put(awake / 60)
                .put(count == 0 ? JSONObject.NULL : (Object) Math.round(sum / count));
        // Puls samo za noć, ne za kratko spavanje preko dana
        if (total < 3 * 3600 || !granted(HEALTH + "HEART_RATE")) {
            nights.put(row.put(JSONObject.NULL));
            night(sleep, hrv, i + 1);
            return;
        }
        AggregateRecordsRequest<Long> request = new AggregateRecordsRequest.Builder<Long>(new TimeInstantRangeFilter.Builder()
                .setStartTime(s.getStartTime()).setEndTime(s.getEndTime()).build())
                .addAggregationType(HeartRateRecord.BPM_AVG).addDataOriginsFilter(s.getMetadata().getDataOrigin()).build();
        manager().aggregate(request, getMainExecutor(), new OutcomeReceiver<AggregateRecordsResponse<Long>, HealthConnectException>() {
            @Override
            public void onResult(AggregateRecordsResponse<Long> response) {
                Long bpm = response.get(HeartRateRecord.BPM_AVG);
                nights.put(row.put(bpm == null ? JSONObject.NULL : (Object) bpm));
                night(sleep, hrv, i + 1);
            }

            @Override
            public void onError(HealthConnectException e) {
                nights.put(row.put(JSONObject.NULL));
                night(sleep, hrv, i + 1);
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

    private static JSONArray weightRows(List<WeightRecord> weights, List<BodyFatRecord> fats) throws JSONException {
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
        return rows;
    }

    private void send() {
        try {
            String key = prefs.getString("key", null);
            if (key == null) {
                key = UUID.randomUUID().toString();
                prefs.edit().putString("key", key).apply();
            }
            JSONObject data = new JSONObject().put("k", key).put("w", weightRows);
            if (RECOVERY) {
                JSONArray list = new JSONArray();
                for (Map.Entry<String, Object[]> d : days.entrySet()) {
                    JSONArray row = new JSONArray().put(d.getKey());
                    for (Object v : d.getValue()) row.put(v == null ? JSONObject.NULL : v);
                    list.put(row);
                }
                data.put("s", nights).put("d", list);
            }
            byte[] json = data.toString().getBytes(StandardCharsets.UTF_8);
            // Podaci idu iza #, a taj dio adrese preglednik ne šalje serveru
            pickBrowser(Uri.parse(URL + "#hc=" + Base64.encodeToString(json, Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING)));
        } catch (Exception e) {
            message(getString(R.string.error) + " " + e.getMessage(), false);
        }
    }

    /** Podaci Hypertrophy Trackera žive u jednom pregledniku, zato se on bira jednom i pamti. */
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
