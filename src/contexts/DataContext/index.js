import PropTypes from "prop-types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const DataContext = createContext({});

export const api = {
  loadData: async () => {
    const json = await fetch("/events.json");
    return json.json();
  },
};


export const DataProvider = ({ children }) => {
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [lastEvent, setLastEvent] = useState(null);
  const getData = useCallback(async () => {
    try {
      setData(await api.loadData());
    } catch (err) {
      setError(err);
    }
  }, []);
  const getLastEvent = () => {
    const events = data?.events;
    const dateTmp = new Date(events[0].date)
    let lastEventIndex = 0;

    for (let i = 1; i < events.length; i += 1) {

      if (dateTmp < new Date(events[i].date)) {
        lastEventIndex = i;
      }
    }
    return events[lastEventIndex]
  }

  useEffect(() => {
    if (data && lastEvent === null) {
      setLastEvent(getLastEvent());
    }
    if (data === null) {
      getData();
    }
  }, [lastEvent, data]);

  return (
    <DataContext.Provider
      // eslint-disable-next-line react/jsx-no-constructed-context-values
      value={{
        lastEvent,
        data,
        error,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

DataProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

export const useData = () => useContext(DataContext);

export default DataContext;
