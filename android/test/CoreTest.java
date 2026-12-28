package app.sixday.workout;
import java.nio.file.*; import java.util.*; import org.json.*;
public class CoreTest {
    static String canon(Object o) throws Exception {
        if (o instanceof JSONObject) { TreeMap<String,String> m = new TreeMap<String,String>(); JSONObject j = (JSONObject) o; for (Iterator<?> i = j.keys(); i.hasNext();) { String k = (String) i.next(); m.put(k, canon(j.get(k))); } return m.toString(); }
        if (o instanceof JSONArray) { List<String> l = new ArrayList<String>(); for (int i = 0; i < ((JSONArray) o).length(); i++) l.add(canon(((JSONArray) o).get(i))); return l.toString(); }
        return o instanceof Number ? String.valueOf(((Number) o).doubleValue()) : String.valueOf(o);
    }
    public static void main(String[] a) throws Exception {
        String plans = new String(Files.readAllBytes(Paths.get("assets/plan.json")), "UTF-8");
        JSONObject c = new JSONObject(new String(Files.readAllBytes(Paths.get("out/cases.json")), "UTF-8"));
        int n = 0, bad = 0; JSONArray out = c.getJSONArray("out");
        for (int i = 0; i < out.length(); i++) { JSONArray q = out.getJSONArray(i); Core k = new Core(plans, q.getString(0)); JSONArray want = q.getJSONArray(2); List<Core.Lift> got = k.lifts(q.getInt(1));
            boolean same = got.size() == want.length(); for (int j = 0; same && j < got.size(); j++) { Core.Lift l = got.get(j); JSONArray w = want.getJSONArray(j); String wt = k.weight(l.name); same = l.name.equals(w.getString(0)) && l.sets.equals(w.getString(1)) && l.rest.equals(w.getString(2)) && (w.isNull(3) ? wt == null : w.getString(3).equals(wt)); }
            JSONArray h = c.getJSONArray("titles").getJSONArray(i); same = same && k.title(q.getInt(1)).equals(h.getString(0)) && k.planName().equals(h.getString(1)); n++; if (!same) { bad++; System.out.println("FAIL list " + i); } }
        JSONArray t = c.getJSONArray("ticks");
        for (int i = 0; i < t.length(); i++) { JSONArray q = t.getJSONArray(i); Core k = new Core(plans, q.getString(0)); k.tick(q.getLong(1), q.getLong(1), q.getString(2)); n++; if (!canon(k.state).equals(canon(new JSONObject(q.getString(3))))) { bad++; System.out.println("FAIL tick " + i + "\n " + k.state + "\n " + q.getString(3)); } }
        JSONArray d = c.getJSONArray("days"); for (int i = 0; i < 7; i++) { n++; long day = d.getJSONArray(i).getLong(0); if (Core.weekday(day) != d.getJSONArray(i).getInt(1) || Core.monday(day) != d.getJSONArray(0).getLong(0)) { bad++; System.out.println("FAIL day " + i); } }
        for (String junk : new String[] { null, "", "not json", "{\"active\":\"p7\",\"profiles\":[]}", "{\"plan\":5,\"done\":[1],\"weights\":3}" }) { n++; if (new Core(plans, junk).lifts(1).size() != 6) { bad++; System.out.println("FAIL junk"); } }
        System.out.println(n + " checks, " + bad + " failed");
    }
}
