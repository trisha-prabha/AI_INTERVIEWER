import mongoose from 'mongoose'

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is not set")
        }
        const conn = await mongoose.connect(process.env.MONGO_URI)
        console.log(`MongoDB Connected: ${conn.connection.host}`)
    } catch (error) {
        // Let the caller decide whether to exit the process.
        console.log(error)
        throw error
    }
}

export default connectDB